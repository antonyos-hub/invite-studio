create index if not exists rsvps_invite_slug_created_at_idx
  on rsvps (invite_slug, created_at);

create index if not exists rsvp_limits_window_started_idx
  on rsvp_limits (window_started);

create index if not exists rsvp_daily_day_idx
  on rsvp_daily (day);
