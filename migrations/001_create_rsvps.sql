create table if not exists rsvps (
  id bigserial primary key,
  invite_slug text not null,
  guest_name text not null,
  attending boolean not null,
  guest_count integer not null,
  message text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists rsvps_invite_slug_idx on rsvps (invite_slug);

create table if not exists app_runtime (
  name text primary key,
  value text not null
);
