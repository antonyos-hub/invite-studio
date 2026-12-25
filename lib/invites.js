import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";

const dir = join(process.cwd(), "invites");

export async function listInvites() {
  const files = (await readdir(dir)).filter((f) => f.endsWith(".json"));
  const invites = [];
  for (const file of files) {
    invites.push(JSON.parse(await readFile(join(dir, file), "utf8")));
  }
  let order = [];
  try {
    order = JSON.parse(await readFile(join(process.cwd(), "lib", "catalog-order.json"), "utf8"));
  } catch {
    order = [];
  }
  const rank = new Map(order.map((slug, index) => [slug, index]));
  invites.sort((a, b) => (rank.get(a.slug) ?? 999) - (rank.get(b.slug) ?? 999) || a.slug.localeCompare(b.slug));
  return invites;
}

export function designKey(invite) {
  const key = String(invite?.journey || invite?.slug || "");
  return /^[a-z0-9-]+$/.test(key) ? key : "";
}

export function resolveColorway(invite, requested) {
  const ways = invite.colorways || {};
  const keys = Object.keys(ways);
  const key = keys.includes(requested) ? requested : invite.defaultColor && ways[invite.defaultColor] ? invite.defaultColor : keys[0];
  const way = key ? ways[key] : null;
  if (!way) return { invite, colorKey: "" };
  const design = designKey(invite);
  return {
    colorKey: key,
    invite: {
      ...invite,
      colorKey: key,
      paperImage: design === "baby-shower" && key === "sage"
        ? `/stationery/baby-shower-sage-envelope.webp?v=sage2`
        : `/stationery/${design}-${key}-paper.webp?v=${design === "quinceanera" ? "cotton6" : "cotton5"}`,
      sealImage: `/stationery/${design}-${key}-seal.webp?v=wax5`,
      stampImage: invite.stampImage || `/stationery/${design}-stamp.webp`,
      surfaceImage: invite.surfaceImage || "",
      accents: way.accents || invite.accents,
      artSrc: way.artSrc || invite.artSrc,
      coverMarkImage: way.coverMarkImage || invite.coverMarkImage,
      colors: {
        ink: way.ink,
        accent: way.accent,
        page: way.page,
        card: way.card,
        inkSoft: way.inkSoft || way.accent,
        line: way.line || way.accent,
        btn: way.btn || way.ink,
        btnText: way.btnText || way.page,
        liner: way.liner || way.card,
      },
    },
  };
}

export async function getInvite(slug) {
  if (!/^[a-z0-9-]+$/.test(slug || "")) return null;
  try {
    return JSON.parse(await readFile(join(dir, `${slug}.json`), "utf8"));
  } catch {
    return null;
  }
}

export function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
