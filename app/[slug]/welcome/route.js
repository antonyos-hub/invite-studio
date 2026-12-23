import { getInvite, resolveColorway } from "../../../lib/invites.js";
import { renderWelcomeSign } from "../../../lib/welcome-page.js";

export const dynamic = "force-dynamic";

export async function GET(request, { params }) {
  const { slug } = await params;
  const found = await getInvite(slug);
  if (!found || !found.welcomeSign) return new Response("Welcome sign not found", { status: 404 });
  const color = new URL(request.url).searchParams.get("color") || "";
  const resolved = resolveColorway(found, /^[a-z0-9-]+$/.test(color) ? color : "");
  return new Response(renderWelcomeSign(resolved.invite), {
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}
