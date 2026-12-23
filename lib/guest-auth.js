import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { sql } from "./db.js";
import { getInvite } from "./invites.js";

function safeEqual(a, b) {
  const left = Buffer.from(String(a));
  const right = Buffer.from(String(b));
  if (left.length !== right.length) {
    timingSafeEqual(left, left);
    return false;
  }
  return timingSafeEqual(left, right);
}

export async function guestListSecret(slug) {
  const invite = await getInvite(slug);
  if (!invite) return "";
  const named = invite.guestListEnv ? process.env[invite.guestListEnv]?.trim() ?? "" : "";
  if (named) return named;
  return process.env.HOST_GUEST_LIST?.trim() ?? "";
}

export function clientHash(request, slug) {
  const forwarded = request.headers.get("x-forwarded-for") || "";
  const ip = forwarded.split(",")[0].trim() || "local";
  return createHash("sha256").update(`${slug}|${ip}`).digest("hex");
}

export async function guestLockState(slug, hash) {
  const rows = await sql(
    `select failures, window_started, locked_until from guest_attempts
     where slug = $1 and client_hash = $2`,
    [slug, hash],
  );
  const row = rows[0];
  if (!row) return { locked: false };
  if (row.locked_until && new Date(row.locked_until).getTime() > Date.now()) return { locked: true };
  return { locked: false };
}

export async function recordGuestFailure(slug, hash) {
  const rows = await sql(
    `select failures, window_started, locked_until from guest_attempts
     where slug = $1 and client_hash = $2`,
    [slug, hash],
  );
  const row = rows[0];
  const now = Date.now();
  const windowStart = row ? new Date(row.window_started).getTime() : now;
  const fresh = !row || now - windowStart > 15 * 60 * 1000;
  const failures = fresh ? 1 : Number(row.failures) + 1;
  const locked = failures >= 5 ? new Date(now + 15 * 60 * 1000).toISOString() : null;
  await sql(
    `insert into guest_attempts (slug, client_hash, failures, window_started, locked_until)
     values ($1, $2, $3, now(), $4)
     on conflict (slug, client_hash) do update
       set failures = $3,
           window_started = case when $5 then now() else guest_attempts.window_started end,
           locked_until = $4`,
    [slug, hash, failures, locked, fresh],
  );
  return { locked: Boolean(locked) };
}

export async function clearGuestFailures(slug, hash) {
  await sql(`delete from guest_attempts where slug = $1 and client_hash = $2`, [slug, hash]);
}

async function signingKey() {
  const rows = await sql("select value from app_runtime where name = $1", ["guest_cookie_key"]);
  if (rows[0]?.value) return rows[0].value;
  const value = randomBytes(32).toString("hex");
  await sql(
    `insert into app_runtime (name, value) values ($1, $2)
     on conflict (name) do nothing`,
    ["guest_cookie_key", value],
  );
  const again = await sql("select value from app_runtime where name = $1", ["guest_cookie_key"]);
  return again[0].value;
}

export async function makeGuestCookie(slug) {
  const key = await signingKey();
  const exp = Date.now() + 12 * 60 * 60 * 1000;
  const payload = `${slug}.${exp}`;
  const sig = createHmac("sha256", key).update(payload).digest("hex");
  return `${payload}.${sig}`;
}

export async function guestCookieValid(slug, cookie) {
  if (!cookie) return false;
  const parts = String(cookie).split(".");
  if (parts.length !== 3) return false;
  const [cookieSlug, exp, sig] = parts;
  if (cookieSlug !== slug || Number(exp) < Date.now()) return false;
  const key = await signingKey();
  const expected = createHmac("sha256", key).update(`${cookieSlug}.${exp}`).digest("hex");
  return safeEqual(sig, expected);
}

export async function passwordMatches(slug, password) {
  const secret = await guestListSecret(slug);
  if (!secret) return false;
  return safeEqual(password, secret);
}

export function readCookie(request, name) {
  const header = request.headers.get("cookie") || "";
  const parts = header.split(";").map((p) => p.trim());
  for (const part of parts) {
    if (part.startsWith(name + "=")) return decodeURIComponent(part.slice(name.length + 1));
  }
  return "";
}

export function sameOriginOk(request) {
  const site = request.headers.get("sec-fetch-site");
  if (site) return site === "same-origin" || site === "none";
  const origin = request.headers.get("origin");
  return Boolean(origin);
}
