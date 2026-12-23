import { saveRsvp } from "../../../lib/rsvp.js";

export const dynamic = "force-dynamic";

const MAX_BODY = 4096;

export async function POST(request) {
  const raw = await request.text();
  if (raw.length > MAX_BODY) {
    return Response.json({ error: "That reply is too large." }, { status: 413 });
  }
  let body;
  try {
    body = JSON.parse(raw);
  } catch {
    return Response.json({ error: "Please send the RSVP again." }, { status: 400 });
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return Response.json({ error: "Please send the RSVP again." }, { status: 400 });
  }
  const result = await saveRsvp({
    slug: String(body.slug || ""),
    name: body.name,
    attending: body.attending,
    guestCount: Number(body.guestCount),
    message: body.message,
    request,
  });
  if (!result.ok) return Response.json({ error: result.error }, { status: result.status });
  return Response.json({ ok: true });
}
