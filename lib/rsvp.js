import { createHash, randomBytes } from "node:crypto";
import { sql } from "./db.js";
import { getInvite } from "./invites.js";
import { trustedClientIp } from "./client-ip.js";

const RSVP_WINDOW_MS = 15 * 60 * 1000;
const RSVP_WINDOW_LIMIT = 8;
const RSVP_DAILY_LIMIT = 12;
const RSVP_EVENT_DAILY_LIMIT = 200;
const RSVP_LIMIT_ROW_TTL = "1 day";
const RSVP_DAILY_ROW_KEEP_DAYS = 1;

function rsvpClientHash(slug) {
  const ip = trustedClientIp();
  return createHash("sha256").update(`rsvp|${slug}|${ip}`).digest("hex");
}

function hashToken(token) {
  return createHash("sha256").update(String(token)).digest("hex");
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

async function enforceRsvpLimit(slug) {
  const hash = rsvpClientHash(slug);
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

export async function clearDemoRsvps(slug) {
  if (slug) {
    await sql(`delete from rsvps where invite_slug = $1`, [slug]);
    return;
  }
  const { listInvites } = await import("./invites.js");
  const slugs = (await listInvites()).filter((invite) => invite.demo).map((invite) => invite.slug);
  if (!slugs.length) return;
  await sql(`delete from rsvps where invite_slug in (select unnest($1::text[]))`, [slugs]);
}

function cleanReply({ name, attending, guestCount, meal, notes, message, note }) {
  const guestName = String(name || "").trim();
  const mealText = String(meal || "").trim();
  const rawNote = String(note || "").trim();
  const composed = String(notes || message || rawNote).trim();
  const count = Number(guestCount);
  if (!guestName || guestName.length > 80) return { ok: false, status: 400, error: "Please share your name." };
  if (typeof attending !== "boolean") return { ok: false, status: 400, error: "Please say whether you will attend." };
  if (!Number.isInteger(count) || count < 0 || count > 20) {
    return { ok: false, status: 400, error: "Guest count must be between 0 and 20." };
  }
  if (attending && count < 1) return { ok: false, status: 400, error: "Please include at least one guest." };
  if (mealText.length > 240) return { ok: false, status: 400, error: "Please keep the meal choice shorter." };
  if (rawNote.length > 500 || composed.length > 900) return { ok: false, status: 400, error: "Please keep the message under 900 characters." };
  return {
    ok: true,
    guestName,
    attending,
    guestCount: attending ? count : 0,
    meal: attending ? mealText : "",
    notes: rawNote,
    message: composed,
  };
}

export async function saveRsvp({ slug, name, attending, guestCount, meal, notes, message, note, request, replyId, replyToken }) {
  const invite = await getInvite(slug);
  if (!invite) return { ok: false, status: 404, error: "Unknown invitation." };
  await pruneExpiredRsvpLimitRows();
  if (request) {
    const limited = await enforceRsvpLimit(slug);
    if (limited) return limited;
  }

  const cleaned = cleanReply({ name, attending, guestCount, meal, notes, message, note });
  if (!cleaned.ok) return cleaned;

  if (invite.demo) {
    await clearDemoRsvps(slug);
    return { ok: true, demo: true, invite };
  }

  if (replyId && replyToken) {
    const updated = await sql(
      `update rsvps
       set guest_name = $1,
           attending = $2,
           guest_count = $3,
           meal = $4,
           notes = $5,
           message = $6,
           updated_at = now()
       where id = $7
         and invite_slug = $8
         and reply_token_hash = $9
       returning id`,
      [cleaned.guestName, cleaned.attending, cleaned.guestCount, cleaned.meal, cleaned.notes, cleaned.message, replyId, slug, hashToken(replyToken)],
    );
    if (updated[0]) return { ok: true, invite, id: updated[0].id, token: replyToken, updated: true };
  }

  const token = randomBytes(18).toString("base64url");
  const stored = await sql(
    `insert into rsvps (invite_slug, guest_name, attending, guest_count, meal, notes, message, reply_token_hash)
     select $1, $2, $3, $4, $5, $6, $7, $8
     where (
         select count(*) from rsvps
         where invite_slug = $1
           and (created_at at time zone 'utc')::date = (now() at time zone 'utc')::date
       ) < $9
     returning id`,
    [slug, cleaned.guestName, cleaned.attending, cleaned.guestCount, cleaned.meal, cleaned.notes, cleaned.message, hashToken(token), RSVP_EVENT_DAILY_LIMIT],
  );
  if (!stored[0]) {
    return {
      ok: false,
      status: 429,
      error: "This invitation has reached today's reply limit. Please try again tomorrow.",
    };
  }
  return { ok: true, invite, id: stored[0].id, token, updated: false };
}

export async function readReply(slug, replyId, replyToken) {
  const invite = await getInvite(slug);
  if (!invite || invite.demo || !replyId || !replyToken) return null;
  const rows = await sql(
    `select id, guest_name, attending, guest_count, meal, notes, message, created_at, updated_at
     from rsvps
     where id = $1 and invite_slug = $2 and reply_token_hash = $3`,
    [replyId, slug, hashToken(replyToken)],
  );
  return rows[0] || null;
}

export async function listRsvps(slug) {
  const invite = await getInvite(slug);
  if (!invite) return null;
  await pruneExpiredRsvpLimitRows();
  if (invite.demo) {
    await clearDemoRsvps(slug);
    return { invite, rows: [], replies: 0, attending: 0, declined: 0, headcount: 0 };
  }
  const rows = await sql(
    `select guest_name, attending, guest_count, meal, notes, message, created_at, updated_at
     from rsvps where invite_slug = $1
     order by updated_at desc, created_at desc
     limit 1000`,
    [slug],
  );
  const attendingRows = rows.filter((row) => row.attending);
  const declined = rows.filter((row) => !row.attending).length;
  const headcount = attendingRows.reduce((sum, row) => sum + Number(row.guest_count), 0);
  return {
    invite,
    rows,
    replies: rows.length,
    attending: attendingRows.length,
    declined,
    headcount,
  };
}

export function rsvpsCsv(data) {
  const header = ["Name", "Attending", "Guests", "Meal", "Notes", "Received", "Updated"];
  const lines = [header.join(",")];
  for (const row of data.rows) {
    const cells = [
      row.guest_name,
      row.attending ? "Yes" : "No",
      row.guest_count,
      row.meal || "",
      row.message || row.notes || "",
      row.created_at ? new Date(row.created_at).toISOString() : "",
      row.updated_at ? new Date(row.updated_at).toISOString() : "",
    ].map(csvCell);
    lines.push(cells.join(","));
  }
  return `${lines.join("\n")}\n`;
}

function csvCell(value) {
  const text = String(value ?? "");
  if (/[",\n]/.test(text)) return `"${text.replaceAll('"', '""')}"`;
  return text;
}
