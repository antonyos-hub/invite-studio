import { cpSync, mkdirSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "public");

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

const entries = [
  "index.html",
  "favicon.ico",
  "favicon.svg",
  "og.jpg",
  "og",
  "css",
  "js",
  "baptism",
  "baby-shower",
  "first-birthday",
  "wedding",
  "bridal-shower",
  "quinceanera",
];

for (const entry of entries) {
  cpSync(join(root, entry), join(out, entry), { recursive: true });
}

console.log("Exported static site to public/");
