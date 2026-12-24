import { getInvite, resolveColorway } from "./invites.js";
import { listRsvps, rsvpsCsv } from "./rsvp.js";
import {
  CLIENT_FAILURE_LIMIT,
  claimGuestAttempt,
  clearGuestFailures,
  clientHash,
  guestCookieValid,
  guestListSecret,
  guestListTokenMatches,
  lockGuestClient,
  makeGuestCookie,
  passwordMatches,
  readCookie,
  sameOriginOk,
} from "./guest-auth.js";
import { renderGuestGate, renderGuestList } from "./guest-page.js";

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

function csv(body, slug) {
  return new Response(body, {
    status: 200,
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="${slug}-guest-list.csv"`,
      "cache-control": "private, no-store",
    },
  });
}

async function loadInvite(slug) {
  const found = await getInvite(slug);
  if (!found) return null;
  return resolveColorway(found, "").invite;
}

async function guestListResponse(request, invite, csvHref) {
  const data = await listRsvps(invite.slug);
  data.invite = invite;
  const url = new URL(request.url);
  if (url.searchParams.get("download") === "csv") return csv(rsvpsCsv(data), invite.slug);
  return html(renderGuestList(data, csvHref));
}

export async function openGuestList(request, slug, token = "") {
  const invite = await loadInvite(slug);
  if (!invite) return new Response("Invitation not found", { status: 404 });

  if (token) {
    if (!guestListTokenMatches(invite, token)) return new Response("Guest list not found", { status: 404 });
    return guestListResponse(request, invite, `/${invite.slug}/guests/${encodeURIComponent(token)}?download=csv`);
  }

  const secret = await guestListSecret(slug);
  if (!secret) return html(renderGuestGate(invite, "This guest list is not open yet."), 503);
  const cookie = readCookie(request, `guest_${slug}`);
  if (await guestCookieValid(slug, cookie)) {
    return guestListResponse(request, invite, `/${invite.slug}/guests?download=csv`);
  }
  return html(renderGuestGate(invite));
}

export async function unlockGuestList(request, slug) {
  const invite = await loadInvite(slug);
  if (!invite) return new Response("Invitation not found", { status: 404 });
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
  return html(renderGuestList(data, `/${invite.slug}/guests?download=csv`), 200, {
    "set-cookie": `guest_${slug}=${encodeURIComponent(cookie)}; Path=/${slug}/guests; HttpOnly; SameSite=Lax; Max-Age=43200${request.headers.get("x-forwarded-proto") === "https" ? "; Secure" : ""}`,
  });
}
