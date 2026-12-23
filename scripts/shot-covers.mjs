import { chromium } from "playwright";
const slugs = ["baptism","baby-shower","first-birthday","wedding","bridal-shower","quinceanera"];
const browser = await chromium.launch({ executablePath: "/usr/local/bin/google-chrome", args: ["--no-sandbox"] });
for (const slug of slugs) {
  const ctx = await browser.newContext({ viewport: { width: 375, height: 812 }, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  await page.goto(`http://127.0.0.1:3000/${slug}`, { waitUntil: "networkidle" });
  await page.waitForTimeout(600);
  await page.screenshot({ path: `/opt/cursor/artifacts/cover-after/${slug}_375_cover.png` });
  await ctx.close();
}
await browser.close();
console.log("covers shot");
