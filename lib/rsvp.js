import { createHash } from "node:crypto";
import { sql } from "./db.js";
import { getInvite } from "./invites.js";
import { trustedClientIp } from "./client-ip.js";

const RSVP_WINDOW_MS = 15 * 60 * 1000;
const RSVP_WINDOW_LIMIT = 8;
const RSVP_DAILY_LIMIT = 12;
const RSVP_EVENT_LIMIT = 400;
const RSVP_EVENT_DAILY_LIMIT = 200;
const RSVP_LIMIT_ROW_TTL = "1 day";
const RSVP_DAILY_ROW_KEEP_DAYS = 1;

function rsvpClientHash(request, slug) {
  const ip = trustedClientIp();
  return createHash("sha256").update(`rsvp|${slug}|${ip}`).digest("hex");
}

export async function pruneExpiredRsvpLimitRows() {
  await sql(
    `delete from rsvp_limits
     where window_started < now() - ($1::interval)`,
    [RSVP_LIMIT_ROW_TTL],
  );
  await sql(
    `delete from rsvp_daily
     where day < ((now() at time zone 'utc')::date - $1::int)`,
    [RSVP_DAILY_ROW_KEEP_DAYS],
  );
}

async function enforceRsvpLimit(request, slug) {
  const hash = rsvpClientHash(request, slug);
  const rows = await sql(
    `insert into rsvp_limits (client_hash, hits, window_started)
     values ($1, 1, now())
     on conflict (client_hash) do update
       set hits = case
             when rsvp_limits.window_started < now() - ($2::int * interval '1 millisecond') then 1
             else rsvp_limits.hits + 1
           end,
           window_started = case
             when rsvp_limits.window_started < now() - ($2::int * interval '1 millisecond') then now()
             else rsvp_limits.window_started
           end
     returning hits`,
    [hash, RSVP_WINDOW_MS],
  );
  if ((rows[0]?.hits || 0) > RSVP_WINDOW_LIMIT) {
    return { ok: false, status: 429, error: "Please wait a few minutes before sending another reply." };
  }

  const daily = await sql(
    `insert into rsvp_daily (slug, client_hash, day, hits)
     values ($1, $2, (now() at time zone 'utc')::date, 1)
     on conflict (slug, client_hash, day) do update
       set hits = rsvp_daily.hits + 1
     returning hits`,
    [slug, hash],
  );
  if ((daily[0]?.hits || 0) > RSVP_DAILY_LIMIT) {
    return { ok: false, status: 429, error: "Please wait until tomorrow before sending another reply." };
  }
  return null;
}

export async function clearExpiredDemoRsvps() {
  const { listInvites } = await import("./invites.js");
  const slugs = (await listInvites()).filter((invite) => invite.demo).map((invite) => invite.slug);
  if (!slugs.length) return;
  await sql(
    `delete from rsvps
     where invite_slug in (select unnest($1::text[]))
       and created_at < date_trunc('day', now())`,
    [slugs],
  );
}

export async function saveRsvp({ slug, name, attending, guestCount, message, request }) {
  const invite = await getInvite(slug);
  if (!invite) return { ok: false, status: 404, error: "Unknown invitation." };
  await pruneExpiredRsvpLimitRows();
  if (request) {
    const limited = await enforceRsvpLimit(request, slug);
    if (limited) return limited;
  }
  if (invite.demo) await clearExpiredDemoRsvps();

  const guestName = String(name || "").trim();
  const note = String(message || "").trim();
  const count = Number(guestCount);
  if (!guestName || guestName.length > 80) return { ok: false, status: 400, error: "Please share your name." };
  if (typeof attending !== "boolean") return { ok: false, status: 400, error: "Please say whether you will attend." };
  if (!Number.isInteger(count) || count < 0 || count > 20) {
    return { ok: false, status: 400, error: "Guest count must be between 0 and 20." };
  }
  if (attending && count < 1) return { ok: false, status: 400, error: "Please include at least one guest." };
  if (note.length > 500) return { ok: false, status: 400, error: "Please keep the message under 500 characters." };

  const stored = await sql(
    `insert into rsvps (invite_slug, guest_name, attending, guest_count, message)
     select $1, $2, $3, $4, $5
     where (
       select count(*) from rsvps where invite_slug = $1
     ) < $6
       and (
         select count(*) from rsvps
         where invite_slug = $1
           and (created_at at time zone 'utc')::date = (now() at time zone 'utc')::date
       ) < $7
     returning id`,
    [slug, guestName, attending, attending ? count : 0, note, RSVP_EVENT_LIMIT, RSVP_EVENT_DAILY_LIMIT],
  );
  if (!stored[0]) {
    const counts = await sql(
      `select
         count(*)::int as total,
         count(*) filter (
           where (created_at at time zone 'utc')::date = (now() at time zone 'utc')::date
         )::int as today
       from rsvps
       where invite_slug = $1`,
      [slug],
    );
    if ((counts[0]?.today || 0) >= RSVP_EVENT_DAILY_LIMIT) {
      return {
        ok: false,
        status: 429,
        error: "This invitation has reached today's reply limit. Please try again tomorrow.",
      };
    }
    return { ok: false, status: 429, error: "This invitation is no longer accepting replies." };
  }
  return { ok: true, invite };
}

export async function listRsvps(slug) {
  const invite = await getInvite(slug);
  if (!invite) return null;
  await pruneExpiredRsvpLimitRows();
  if (invite.demo) await clearExpiredDemoRsvps();
  const rows = await sql(
    `select guest_name, attending, guest_count, message, created_at
     from rsvps where invite_slug = $1
     order by created_at desc`,
    [slug],
  );
  const attending = rows.filter((r) => r.attending);
  const headcount = attending.reduce((sum, r) => sum + Number(r.guest_count), 0);
  return { invite, rows, replies: rows.length, attending: attending.length, headcount };
}
