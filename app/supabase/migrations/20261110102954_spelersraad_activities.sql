create table public.sr_activities (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  activity_date date,
  start_time text not null default '',
  location text not null default '',
  status text not null default 'gepland' check (status in ('idee','gepland','afgerond')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.sr_activity_items (
  id uuid primary key default gen_random_uuid(),
  activity_id uuid not null references public.sr_activities(id) on delete cascade,
  title text not null,
  assignee_id uuid references public.sr_members(id) on delete set null,
  deadline date,
  done boolean not null default false,
  done_at timestamptz,
  sort int not null default 0,
  created_at timestamptz not null default now()
);

create table public.sr_activity_schedule (
  id uuid primary key default gen_random_uuid(),
  activity_id uuid not null references public.sr_activities(id) on delete cascade,
  time_label text not null default '',
  description text not null,
  sort int not null default 0,
  created_at timestamptz not null default now()
);

create index sr_activity_items_activity_idx on public.sr_activity_items (activity_id);
create index sr_activity_items_assignee_idx on public.sr_activity_items (assignee_id);
create index sr_activity_schedule_activity_idx on public.sr_activity_schedule (activity_id);

alter table public.sr_activities enable row level security;
alter table public.sr_activity_items enable row level security;
alter table public.sr_activity_schedule enable row level security;

alter table public.sr_comments drop constraint if exists sr_comments_target_type_check;
alter table public.sr_comments add constraint sr_comments_target_type_check check (target_type in ('agenda','action','activity'));
