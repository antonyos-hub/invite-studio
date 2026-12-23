import { sql } from "./db.js";
import { getInvite } from "./invites.js";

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

export async function saveRsvp({ slug, name, attending, guestCount, message }) {
  const invite = await getInvite(slug);
  if (!invite) return { ok: false, status: 404, error: "Unknown invitation." };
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
