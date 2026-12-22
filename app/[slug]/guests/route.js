import { getInvite } from "../../../lib/invites.js";
import { listRsvps } from "../../../lib/rsvp.js";
import {
  guestCookieValid,
  guestListSecret,
  makeGuestCookie,
  passwordMatches,
  readCookie,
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
  const invite = await getInvite(slug);
  if (!invite) return new Response("Invitation not found", { status: 404 });
  const secret = await guestListSecret(slug);
  if (!secret) return html(renderGuestGate(invite, "This guest list is not open yet."), 503);
  const cookie = readCookie(request, `guest_${slug}`);
  if (await guestCookieValid(slug, cookie)) {
    const data = await listRsvps(slug);
    return html(renderGuestList(data));
  }
  return html(renderGuestGate(invite));
}

export async function POST(request, { params }) {
  const { slug } = await params;
  const invite = await getInvite(slug);
  if (!invite) return new Response("Invitation not found", { status: 404 });
  if (!sameOriginOk(request)) return html(renderGuestGate(invite, "Please open the guest list from this site."), 403);
  const secret = await guestListSecret(slug);
  if (!secret) return html(renderGuestGate(invite, "This guest list is not open yet."), 503);
  const form = await request.formData();
  const password = String(form.get("password") || "");
  if (!(await passwordMatches(slug, password))) {
    return html(renderGuestGate(invite, "That password did not match."), 401);
  }
  const cookie = await makeGuestCookie(slug);
  const data = await listRsvps(slug);
  return html(renderGuestList(data), 200, {
    "set-cookie": `guest_${slug}=${encodeURIComponent(cookie)}; Path=/${slug}/guests; HttpOnly; SameSite=Lax; Max-Age=43200`,
  });
}
