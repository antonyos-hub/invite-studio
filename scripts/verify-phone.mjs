import { chromium } from "playwright";
import { mkdirSync } from "node:fs";

const pages = [
  { slug: "", name: "showcase" },
  { slug: "baptism", name: "baptism" },
  { slug: "baby-shower", name: "baby-shower" },
  { slug: "first-birthday", name: "first-birthday" },
  { slug: "wedding", name: "wedding" },
  { slug: "bridal-shower", name: "bridal-shower" },
  { slug: "quinceanera", name: "quinceanera" },
];

const artifacts = "/opt/cursor/artifacts";
mkdirSync(artifacts, { recursive: true });
mkdirSync("/tmp/verify", { recursive: true });

const browser = await chromium.launch({
  executablePath: "/usr/local/bin/google-chrome",
  args: ["--no-sandbox"],
});

const failures = [];

async function overflow(page) {
  return page.evaluate(() => {
    const doc = document.documentElement;
    const body = document.body;
    const sw = Math.max(doc.scrollWidth, body.scrollWidth);
    const cw = doc.clientWidth;
    const offenders = [];
    document.querySelectorAll("body *").forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && (r.right > cw + 1 || r.left < -1)) {
        const tag = el.tagName.toLowerCase() + (el.id ? "#" + el.id : "") + (el.className && typeof el.className === "string" ? "." + el.className.split(" ")[0] : "");
        offenders.push({ tag, left: Math.round(r.left), right: Math.round(r.right), width: Math.round(r.width) });
      }
    });
    return { sw, cw, overflow: sw > cw + 1, offenders: offenders.slice(0, 12) };
  });
}

for (const p of pages) {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
    userAgent:
      "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
  });
  const page = await context.newPage();
  const url = p.slug ? `http://127.0.0.1:8000/${p.slug}/` : "http://127.0.0.1:8000/";
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (msg) => {
    if (msg.type() === "error" && !/favicon/i.test(msg.text())) errors.push(msg.text());
  });

  await page.goto(url, { waitUntil: "networkidle" });
  await page.waitForTimeout(400);

  const ov1 = await overflow(page);
  if (ov1.overflow) failures.push({ page: p.name, stage: "cover-overflow", ov1 });

  if (!p.slug) {
    await page.screenshot({ path: `${artifacts}/showcase_phone.png`, fullPage: true });
    const links = await page.$$eval("a.phone", (as) => as.map((a) => a.getAttribute("href")));
    if (links.length !== 6) failures.push({ page: "showcase", issue: "expected 6 phone links", links });
    if (errors.length) failures.push({ page: "showcase", errors });
    await context.close();
    continue;
  }

  await page.screenshot({ path: `${artifacts}/${p.name.replaceAll("-", "_")}_cover.png` });

  const hint = await page.locator(".open-hint").innerText();
  if (!/click here to open/i.test(hint)) failures.push({ page: p.name, issue: "missing open hint", hint });

  await page.locator("#envelope").click();
  await page.waitForTimeout(2400);

  const opened = await page.evaluate(() => document.body.classList.contains("opened"));
  if (!opened) failures.push({ page: p.name, issue: "envelope did not open" });

  await page.screenshot({ path: `${artifacts}/${p.name.replaceAll("-", "_")}_opened.png` });

  const ov2 = await overflow(page);
  if (ov2.overflow) failures.push({ page: p.name, stage: "opened-overflow", ov2 });

  // countdown present
  const days = await page.locator("#cdDays").innerText();
  if (!/^\d+$/.test(days)) failures.push({ page: p.name, issue: "countdown missing", days });

  // calendar buttons
  const googleHref = await page.locator("#calGoogle").getAttribute("href");
  if (!googleHref || !googleHref.includes("calendar.google.com")) {
    failures.push({ page: p.name, issue: "google calendar href", googleHref });
  }

  const [download] = await Promise.all([
    page.waitForEvent("download", { timeout: 4000 }).catch(() => null),
    page.locator("#calApple").click(),
  ]);
  if (!download) failures.push({ page: p.name, issue: "ics download did not start" });

  const maps = await page.$$eval("[data-maps]", (els) => els.map((e) => e.getAttribute("href")));
  if (!maps.length || maps.some((h) => !h || !(h.includes("google.com/maps") || h.includes("maps.apple.com")))) {
    failures.push({ page: p.name, issue: "map buttons", maps });
  }

  // mute button
  const musicVisible = await page.locator("#musicBtn").isVisible();
  if (!musicVisible) failures.push({ page: p.name, issue: "mute button hidden" });
  await page.locator("#musicBtn").click();
  const pressed = await page.locator("#musicBtn").getAttribute("aria-pressed");
  if (pressed !== "true") failures.push({ page: p.name, issue: "mute toggle failed", pressed });

  // RSVP validation then success
  await page.locator("#rsvp").scrollIntoViewIfNeeded();
  await page.locator("button[type=submit]").click();
  const nameErr = await page.locator("#f-name").evaluate((el) => el.classList.contains("error"));
  if (!nameErr) failures.push({ page: p.name, issue: "rsvp validation missing" });

  await page.fill("#guestName", "Jordan Hale");
  await page.locator("label.choice", { hasText: "Joyfully accepts" }).click();
  await page.selectOption("#adults", "2");
  await page.selectOption("#kids", "1");
  await page.fill("#note", "Cannot wait to celebrate.");
  await page.locator("button[type=submit]").click();
  await page.waitForTimeout(300);
  const thanks = await page.locator("#thanks").evaluate((el) => el.classList.contains("show"));
  const thanksText = await page.locator("#thanksText").innerText();
  if (!thanks || !/Jordan/.test(thanksText)) failures.push({ page: p.name, issue: "rsvp confirmation", thanks, thanksText });

  // scroll through remaining sections and recheck overflow
  for (const id of ["details", "blessing", "thank"]) {
    await page.locator("#" + id).scrollIntoViewIfNeeded();
    await page.waitForTimeout(150);
    const ov = await overflow(page);
    if (ov.overflow) failures.push({ page: p.name, stage: id + "-overflow", ov });
  }

  if (errors.length) failures.push({ page: p.name, errors });
  await context.close();
}

await browser.close();
console.log(JSON.stringify({ ok: failures.length === 0, failures }, null, 2));
if (failures.length) process.exit(1);
