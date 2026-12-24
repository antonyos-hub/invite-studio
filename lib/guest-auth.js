import { createHash, createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { sql } from "./db.js";
import { getInvite } from "./invites.js";
import { trustedClientIp } from "./client-ip.js";

export const CLIENT_FAILURE_LIMIT = 5;
const FAILURE_WINDOW_MS = 15 * 60 * 1000;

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
  const hash = String(invite.guestListPasswordHash || "").trim();
  if (hash) return hash;
  const name = invite.guestListEnv || "";
  if (!name) return "";
  return process.env[name]?.trim() ?? "";
}

function passwordHashMatches(password, stored) {
  const parts = String(stored).split("$");
  if (parts.length !== 3 || parts[0] !== "scrypt") return false;
  const [, salt, expected] = parts;
  if (!salt || !expected) return false;
  const actual = scryptSync(String(password), salt, 32).toString("hex");
  return safeEqual(actual, expected);
}

export function replyCookieName(slug) {
  return `rsvp_${slug}`;
}

export function readReplyCookie(request, slug) {
  const raw = readCookie(request, replyCookieName(slug));
  const split = raw.indexOf(".");
  if (split < 1) return null;
  const id = Number(raw.slice(0, split));
  const token = raw.slice(split + 1);
  if (!Number.isInteger(id) || id < 1 || !token) return null;
  return { id, token };
}

export function replyCookieHeader(request, slug, id, token) {
  const secure = requestIsHttps(request) ? "; Secure" : "";
  return `${replyCookieName(slug)}=${encodeURIComponent(`${id}.${token}`)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=15552000${secure}`;
}

function requestIsHttps(request) {
  const forwarded = request.headers.get("x-forwarded-proto");
  if (forwarded) return forwarded.split(",")[0].trim() === "https";
  try {
    return new URL(request.url).protocol === "https:";
  } catch {
    return false;
  }
}

export function clientHash(request, slug) {
  const ip = trustedClientIp();
  return createHash("sha256").update(`${slug}|${ip}`).digest("hex");
}

async function readAttempt(slug, hash) {
  const rows = await sql(
    `select failures, window_started, locked_until from guest_attempts
     where slug = $1 and client_hash = $2`,
    [slug, hash],
  );
  return rows[0] || null;
}

function attemptLocked(row) {
  return Boolean(row?.locked_until && new Date(row.locked_until).getTime() > Date.now());
}

export async function claimGuestAttempt(slug, hash) {
  const current = await readAttempt(slug, hash);
  if (attemptLocked(current)) return { allowed: false, failures: Number(current.failures) || 0 };
  const rows = await sql(
    `insert into guest_attempts (slug, client_hash, failures, window_started, locked_until)
     values ($1, $2, 1, now(), null)
     on conflict (slug, client_hash) do update
       set failures = case
             when guest_attempts.window_started < now() - ($3::int * interval '1 millisecond') then 1
             else guest_attempts.failures + 1
           end,
           window_started = case
             when guest_attempts.window_started < now() - ($3::int * interval '1 millisecond') then now()
             else guest_attempts.window_started
           end,
           locked_until = case
             when guest_attempts.window_started < now() - ($3::int * interval '1 millisecond') then null
             else guest_attempts.locked_until
           end
     where (guest_attempts.locked_until is null or guest_attempts.locked_until <= now())
       and (
         guest_attempts.window_started < now() - ($3::int * interval '1 millisecond')
         or guest_attempts.failures < $4
       )
     returning failures, locked_until`,
    [slug, hash, FAILURE_WINDOW_MS, CLIENT_FAILURE_LIMIT],
  );
  const row = rows[0];
  if (!row) return { allowed: false, failures: CLIENT_FAILURE_LIMIT };
  return { allowed: true, failures: Number(row.failures) || 0 };
}

export async function lockGuestClient(slug, hash) {
  await sql(
    `update guest_attempts
     set locked_until = now() + ($3::int * interval '1 millisecond')
     where slug = $1 and client_hash = $2 and failures >= $4`,
    [slug, hash, FAILURE_WINDOW_MS, CLIENT_FAILURE_LIMIT],
  );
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
  if (secret.startsWith("scrypt$")) return passwordHashMatches(password, secret);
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
