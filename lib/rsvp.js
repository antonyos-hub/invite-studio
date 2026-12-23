import { createHash } from "node:crypto";
import { sql } from "./db.js";
import { getInvite } from "./invites.js";

const RSVP_WINDOW_MS = 15 * 60 * 1000;
const RSVP_WINDOW_LIMIT = 8;
const RSVP_DAILY_LIMIT = 80;

function rsvpClientHash(request) {
  const forwarded = request?.headers?.get("x-forwarded-for") || "";
  const ip = forwarded.split(",")[0].trim() || "local";
  return createHash("sha256").update(`rsvp|${ip}`).digest("hex");
}

async function enforceRsvpLimit(request) {
  const hash = rsvpClientHash(request);
  const rows = await sql(`select hits, window_started from rsvp_limits where client_hash = $1`, [hash]);
  const row = rows[0];
  const now = Date.now();
  if (!row || now - new Date(row.window_started).getTime() > RSVP_WINDOW_MS) {
    await sql(
      `insert into rsvp_limits (client_hash, hits, window_started)
       values ($1, 1, now())
       on conflict (client_hash) do update set hits = 1, window_started = now()`,
      [hash],
    );
    return null;
  }
  if (row.hits >= RSVP_WINDOW_LIMIT) {
    return { ok: false, status: 429, error: "Please wait a few minutes before sending another reply." };
  }
  await sql(`update rsvp_limits set hits = hits + 1 where client_hash = $1`, [hash]);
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
  if (request) {
    const limited = await enforceRsvpLimit(request);
    if (limited) return limited;
  }
  if (invite.demo) await clearExpiredDemoRsvps();

  const daily = await sql(
    `select count(*)::int as n from rsvps
     where invite_slug = $1 and created_at >= date_trunc('day', now())`,
    [slug],
  );
  if ((daily[0]?.n || 0) >= RSVP_DAILY_LIMIT) {
    return { ok: false, status: 429, error: "This invitation has reached today's reply limit." };
  }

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

  await sql(
    `insert into rsvps (invite_slug, guest_name, attending, guest_count, message)
     values ($1, $2, $3, $4, $5)`,
    [slug, guestName, attending, attending ? count : 0, note],
  );
  return { ok: true, invite };
}

export async function listRsvps(slug) {
  const invite = await getInvite(slug);
  if (!invite) return null;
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
