import { getInvite, resolveColorway } from "../../../lib/invites.js";
import { listRsvps } from "../../../lib/rsvp.js";
import {
  clearGuestFailures,
  clientHash,
  guestCookieValid,
  guestListSecret,
  guestLockState,
  makeGuestCookie,
  passwordMatches,
  readCookie,
  recordGuestFailure,
  sameOriginOk,
} from "../../../lib/guest-auth.js";
import { renderGuestGate, renderGuestList } from "../../../lib/guest-page.js";

export const dynamic = "force-dynamic";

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
  const secret = await guestListSecret(slug);
  if (!secret) return html(renderGuestGate(invite, "This guest list is not open yet."), 503);
  const hash = clientHash(request, slug);
  if ((await guestLockState(slug, hash)).locked) {
    return html(renderGuestGate(invite, "Too many attempts. Please wait and try again."), 429);
  }
  const form = await request.formData();
  const password = String(form.get("password") || "");
  if (!(await passwordMatches(slug, password))) {
    const failed = await recordGuestFailure(slug, hash);
    const message = failed.locked ? "Too many attempts. Please wait and try again." : "That password did not match.";
    return html(renderGuestGate(invite, message), failed.locked ? 429 : 401);
  }
  await clearGuestFailures(slug, hash);
  const cookie = await makeGuestCookie(slug);
  const data = await listRsvps(slug);
  data.invite = invite;
  return html(renderGuestList(data), 200, {
    "set-cookie": `guest_${slug}=${encodeURIComponent(cookie)}; Path=/${slug}/guests; HttpOnly; SameSite=Lax; Max-Age=43200`,
  });
}
