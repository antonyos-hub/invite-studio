import { saveRsvp } from "../../../lib/rsvp.js";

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

export async function POST(request) {
  const raw = await readLimitedBody(request);
  if (raw == null) {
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
