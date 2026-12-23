import { listInvites } from "../lib/invites.js";
import { renderShowcase } from "../lib/showcase.js";

export const dynamic = "force-dynamic";

export async function GET() {
  const invites = await listInvites();
  return new Response(renderShowcase(invites), {
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}
