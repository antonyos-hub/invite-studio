create table if not exists guest_attempts (
  slug text not null,
  client_hash text not null,
  failures integer not null default 0,
  window_started timestamptz not null default now(),
  locked_until timestamptz,
  primary key (slug, client_hash)
);
