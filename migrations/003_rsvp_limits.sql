create table if not exists rsvp_limits (
  client_hash text primary key,
  hits integer not null default 0,
  window_started timestamptz not null default now()
);
