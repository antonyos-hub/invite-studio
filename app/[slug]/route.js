import { getInvite } from "../../lib/invites.js";
import { renderInvite } from "../../lib/render-invite.js";

export const dynamic = "force-dynamic";

export async function GET(_request, { params }) {
  const { slug } = await params;
  const invite = await getInvite(slug);
  if (!invite) return new Response("Invitation not found", { status: 404 });
  return new Response(renderInvite(invite), {
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}
