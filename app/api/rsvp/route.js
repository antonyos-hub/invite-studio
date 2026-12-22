import { saveRsvp } from "../../../lib/rsvp.js";

export const dynamic = "force-dynamic";

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Please send the RSVP again." }, { status: 400 });
  }
  const result = await saveRsvp({
    slug: String(body.slug || ""),
    name: body.name,
    attending: body.attending,
    guestCount: Number(body.guestCount),
    message: body.message,
  });
  if (!result.ok) return Response.json({ error: result.error }, { status: result.status });
  return Response.json({ ok: true });
}
