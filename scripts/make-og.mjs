import { chromium } from "playwright";
import { mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
mkdirSync(join(root, "public", "og"), { recursive: true });

const cards = [
  { file: "public/og.jpg", title: "Sealed & Sweet Invites", sub: "Interactive invitation demos", bg: "#F6F0E6", ink: "#2A241C", accent: "#B08968", script: "Italianno" },
  { file: "public/og/baptism.jpg", title: "Elena's Baptism", sub: "Saturday, April 17, 2027", bg: "#E9F0F7", ink: "#1F2F4A", accent: "#7E99B3", script: "Italianno" },
  { file: "public/og/baby-shower.jpg", title: "Whitaker Baby Shower", sub: "Sunday, May 9, 2027", bg: "#F4F0E6", ink: "#3D4A3E", accent: "#7D9178", script: "Fraunces" },
  { file: "public/og/first-birthday.jpg", title: "Milo Turns One", sub: "Saturday, June 12, 2027", bg: "#FFF0F5", ink: "#4A3B55", accent: "#E07A9A", script: "Fredoka" },
  { file: "public/og/wedding.jpg", title: "Amelia & Julian", sub: "Saturday, October 16, 2027", bg: "#0B0907", ink: "#F4E6C3", accent: "#D4AF37", script: "Great Vibes" },
  { file: "public/og/bridal-shower.jpg", title: "Nora's Bridal Shower", sub: "Sunday, August 8, 2027", bg: "#F8EDE8", ink: "#5A3A40", accent: "#B76E79", script: "Great Vibes" },
  { file: "public/og/quinceanera.jpg", title: "Isabella's Quinceañera", sub: "Saturday, September 18, 2027", bg: "#FBEDEA", ink: "#6B3A45", accent: "#C48B7A", script: "Pinyon Script" },
];

function html(card) {
  return `<!DOCTYPE html><html><head>
  <link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@500&family=Italianno&family=Great+Vibes&family=Pinyon+Script&family=Fredoka:wght@600&family=Fraunces:ital,opsz,wght@1,9..144,400&display=swap" rel="stylesheet">
  <style>
    html,body{margin:0;width:1200px;height:630px;background:${card.bg};color:${card.ink};
      display:flex;align-items:center;justify-content:center;font-family:Georgia,serif}
    .card{width:1040px;height:500px;border:1px solid ${card.accent};display:flex;flex-direction:column;
      align-items:center;justify-content:center;text-align:center;padding:40px}
    .kicker{font-family:Cinzel,serif;letter-spacing:.28em;text-transform:uppercase;font-size:18px;color:${card.accent}}
    h1{font-family:'${card.script}',cursive;font-size:92px;font-weight:400;margin:12px 0 8px;line-height:1}
    p{font-size:28px;font-style:italic;opacity:.85}
  </style></head>
  <body><div class="card">
    <div class="kicker">Sealed &amp; Sweet Invites</div>
    <h1>${card.title}</h1>
    <p>${card.sub}</p>
  </div></body></html>`;
}

const browser = await chromium.launch({ executablePath: "/usr/local/bin/google-chrome", args: ["--no-sandbox"] });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });

for (const card of cards) {
  await page.setContent(html(card), { waitUntil: "networkidle" });
  const png = join("/tmp", card.file.replaceAll("/", "-") + ".png");
  await page.screenshot({ path: png, type: "png" });
  const out = join(root, card.file);
  const ff = spawnSync("ffmpeg", ["-y", "-i", png, "-vf", "scale=1200:630", "-q:v", "4", out], { encoding: "utf8" });
  if (ff.status !== 0) throw new Error(ff.stderr);
  console.log("wrote", card.file);
}

await browser.close();
