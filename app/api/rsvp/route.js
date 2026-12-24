import { readReply, saveRsvp } from "../../../lib/rsvp.js";
import { readReplyCookie, replyCookieHeader, sameOriginOk } from "../../../lib/guest-auth.js";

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

export async function GET(request) {
  const slug = new URL(request.url).searchParams.get("slug") || "";
  const cookie = readReplyCookie(request, slug);
  if (!cookie) return Response.json({ ok: true, reply: null });
  const reply = await readReply(slug, cookie.id, cookie.token);
  if (!reply) return Response.json({ ok: true, reply: null });
  return Response.json({
    ok: true,
    reply: {
      name: reply.guest_name,
      attending: reply.attending,
      guestCount: reply.guest_count,
      meal: reply.meal || "",
      note: reply.notes || "",
      notes: reply.message || reply.notes || "",
    },
  });
}

export async function POST(request) {
  if (!sameOriginOk(request)) {
    return Response.json({ error: "Please send the RSVP from this invitation." }, { status: 403 });
  }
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
  const slug = String(body.slug || "");
  const cookie = readReplyCookie(request, slug);
  const result = await saveRsvp({
    slug,
    name: body.name,
    attending: body.attending,
    guestCount: Number(body.guestCount),
    meal: body.meal,
    note: body.note,
    notes: body.notes,
    message: body.message,
    request,
    replyId: cookie?.id,
    replyToken: cookie?.token,
  });
  if (!result.ok) return Response.json({ error: result.error }, { status: result.status });
  const headers = {};
  if (result.id && result.token) headers["set-cookie"] = replyCookieHeader(request, slug, result.id, result.token);
  return Response.json({ ok: true, demo: Boolean(result.demo), updated: Boolean(result.updated) }, { headers });
}
