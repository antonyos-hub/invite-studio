alter table rsvps add column if not exists meal text not null default '';
alter table rsvps add column if not exists notes text not null default '';
alter table rsvps add column if not exists reply_token_hash text not null default '';
alter table rsvps add column if not exists updated_at timestamptz not null default now();

create index if not exists rsvps_reply_token_hash_idx
  on rsvps (invite_slug, reply_token_hash);
