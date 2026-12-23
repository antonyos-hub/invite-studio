create table if not exists rsvp_daily (
  slug text not null,
  client_hash text not null,
  day date not null default (now() at time zone 'utc')::date,
  hits integer not null default 0,
  primary key (slug, client_hash, day)
);
