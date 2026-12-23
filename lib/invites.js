import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";

const dir = join(process.cwd(), "invites");

export async function listInvites() {
  const files = (await readdir(dir)).filter((f) => f.endsWith(".json")).sort();
  const invites = [];
  for (const file of files) {
    invites.push(JSON.parse(await readFile(join(dir, file), "utf8")));
  }
  return invites;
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
