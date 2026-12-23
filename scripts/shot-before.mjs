import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
const out = "/opt/cursor/artifacts/pass2-before";
mkdirSync(out, { recursive: true });
const pages = ["", "baptism", "baby-shower", "first-birthday", "wedding", "bridal-shower", "quinceanera"];
const browser = await chromium.launch({ executablePath: "/usr/local/bin/google-chrome", args: ["--no-sandbox"] });
for (const slug of pages) {
  const name = slug || "gallery";
  for (const vp of [{ w: 375, h: 812, tag: "375" }, { w: 1280, h: 800, tag: "desktop" }]) {
    const ctx = await browser.newContext({ viewport: { width: vp.w, height: vp.h }, deviceScaleFactor: 1 });
    const page = await ctx.newPage();
    await page.goto(slug ? `http://127.0.0.1:3000/${slug}` : "http://127.0.0.1:3000/", { waitUntil: "networkidle" });
    await page.waitForTimeout(300);
    await page.screenshot({ path: `${out}/${name}_${vp.tag}_cover.png` });
    await ctx.close();
  }
}
await browser.close();
console.log("before shots done");
