import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { getInvite, resolveColorway } from "../../lib/invites.js";
import { renderInvite } from "../../lib/render-invite.js";

export const dynamic = "force-dynamic";

const PROTOTYPE_PAGES = {
  "arabic-wedding": "arabic-wedding",
  nikkah: "nikkah",
  iftar: "iftar",
  eid: "eid",
  "primera-comunion": "primera-comunion",
};

export async function GET(request, { params }) {
  const { slug } = await params;
  const prototype = PROTOTYPE_PAGES[slug];
  if (prototype) {
    const html = await readFile(join(process.cwd(), "public", "prototypes", prototype, "index.html"), "utf8");
    return new Response(html, {
      headers: { "content-type": "text/html; charset=utf-8" },
    });
  }
  const invite = await getInvite(slug);
  if (!invite) return new Response("Invitation not found", { status: 404 });
  const url = new URL(request.url);
  const color = url.searchParams.get("color") || "";
  const guest = (url.searchParams.get("guest") || "").trim().slice(0, 80);
  const resolved = resolveColorway(invite, /^[a-z0-9-]+$/.test(color) ? color : "");
  return new Response(renderInvite(resolved.invite, guest), {
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}
