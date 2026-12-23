import { getInvite, resolveColorway } from "../../lib/invites.js";
import { renderInvite } from "../../lib/render-invite.js";

export const dynamic = "force-dynamic";

export async function GET(request, { params }) {
  const { slug } = await params;
  const invite = await getInvite(slug);
  if (!invite) return new Response("Invitation not found", { status: 404 });
  const color = new URL(request.url).searchParams.get("color") || "";
  const resolved = resolveColorway(invite, /^[a-z0-9-]+$/.test(color) ? color : "");
  return new Response(renderInvite(resolved.invite), {
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}
