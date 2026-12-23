import { getInvite, resolveColorway } from "../../../lib/invites.js";
import { listRsvps } from "../../../lib/rsvp.js";
import {
  CLIENT_FAILURE_LIMIT,
  claimGuestAttempt,
  clearGuestFailures,
  clientHash,
  guestCookieValid,
  guestListSecret,
  lockGuestClient,
  makeGuestCookie,
  passwordMatches,
  readCookie,
  sameOriginOk,
} from "../../../lib/guest-auth.js";
import { renderGuestGate, renderGuestList } from "../../../lib/guest-page.js";

export const dynamic = "force-dynamic";

const MAX_BODY = 4096;

async function readLimitedBody(request) {
  const declared = Number(request.headers.get("content-length") || "");
  if (Number.isFinite(declared) && declared > MAX_BODY) return null;
  if (!request.body) return "";
  const reader = request.body.getReader();
  const chunks = [];
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > MAX_BODY) {
      await reader.cancel().catch(() => {});
      return null;
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder().decode(bytes);
}

function html(body, status = 200, extra = {}) {
  return new Response(body, {
    status,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "private, no-store",
      ...extra,
    },
  });
}

export async function GET(request, { params }) {
  const { slug } = await params;
  const found = await getInvite(slug);
  if (!found) return new Response("Invitation not found", { status: 404 });
  const invite = resolveColorway(found, "").invite;
  const secret = await guestListSecret(slug);
  if (!secret) return html(renderGuestGate(invite, "This guest list is not open yet."), 503);
  const cookie = readCookie(request, `guest_${slug}`);
  if (await guestCookieValid(slug, cookie)) {
    const data = await listRsvps(slug);
    data.invite = invite;
    return html(renderGuestList(data));
  }
  return html(renderGuestGate(invite));
}

export async function POST(request, { params }) {
  const { slug } = await params;
  const found = await getInvite(slug);
  if (!found) return new Response("Invitation not found", { status: 404 });
  const invite = resolveColorway(found, "").invite;
  if (!sameOriginOk(request)) return html(renderGuestGate(invite, "Please open the guest list from this site."), 403);
  const raw = await readLimitedBody(request);
  if (raw == null) return html(renderGuestGate(invite, "That request is too large."), 413);
  const secret = await guestListSecret(slug);
  if (!secret) return html(renderGuestGate(invite, "This guest list is not open yet."), 503);
  const hash = clientHash(request, slug);
  const form = new URLSearchParams(raw);
  const password = String(form.get("password") || "");
  const claim = await claimGuestAttempt(slug, hash);
  const matches = await passwordMatches(slug, password);
  if (!claim.allowed) {
    if (!matches) return html(renderGuestGate(invite, "Too many attempts. Please wait and try again."), 429);
  } else if (!matches) {
    const locked = claim.failures >= CLIENT_FAILURE_LIMIT;
    if (locked) await lockGuestClient(slug, hash);
    const message = locked ? "Too many attempts. Please wait and try again." : "That password did not match.";
    return html(renderGuestGate(invite, message), locked ? 429 : 401);
  }
  await clearGuestFailures(slug, hash);
  const cookie = await makeGuestCookie(slug);
  const data = await listRsvps(slug);
  data.invite = invite;
  return html(renderGuestList(data), 200, {
    "set-cookie": `guest_${slug}=${encodeURIComponent(cookie)}; Path=/${slug}/guests; HttpOnly; Secure; SameSite=Lax; Max-Age=43200`,
  });
}
