alter table public.sr_members
  add column if not exists first_seen timestamptz,
  add column if not exists last_seen timestamptz,
  add column if not exists visit_count integer not null default 0;
