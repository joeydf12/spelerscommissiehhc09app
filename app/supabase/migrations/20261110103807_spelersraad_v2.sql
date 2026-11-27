create table public.sr_settings (
  key text primary key,
  value text not null default ''
);

create table public.sr_decisions (
  id uuid primary key default gen_random_uuid(),
  meeting_id uuid not null references public.sr_meetings(id) on delete cascade,
  text text not null,
  sort int not null default 0,
  created_at timestamptz not null default now()
);
create index sr_decisions_meeting_idx on public.sr_decisions (meeting_id);

create table public.sr_attendance (
  meeting_id uuid not null references public.sr_meetings(id) on delete cascade,
  member_id uuid not null references public.sr_members(id) on delete cascade,
  status text not null check (status in ('komt','misschien','komt_niet')),
  updated_at timestamptz not null default now(),
  primary key (meeting_id, member_id)
);

create table public.sr_people (
  id uuid primary key default gen_random_uuid(),
  target_type text not null check (target_type in ('action','activity_item')),
  target_id uuid not null,
  member_id uuid not null references public.sr_members(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (target_type, target_id, member_id)
);
create index sr_people_target_idx on public.sr_people (target_type, target_id);

create table public.sr_action_subtasks (
  id uuid primary key default gen_random_uuid(),
  action_id uuid not null references public.sr_actions(id) on delete cascade,
  title text not null,
  done boolean not null default false,
  sort int not null default 0,
  created_at timestamptz not null default now()
);
create index sr_subtasks_action_idx on public.sr_action_subtasks (action_id);

create table public.sr_attachments (
  id uuid primary key default gen_random_uuid(),
  target_type text not null check (target_type in ('meeting','comment')),
  target_id uuid not null,
  url text not null,
  name text not null default '',
  mime text not null default '',
  size int not null default 0,
  uploaded_by_name text not null default '',
  created_at timestamptz not null default now()
);
create index sr_attachments_target_idx on public.sr_attachments (target_type, target_id);

create table public.sr_reactions (
  id uuid primary key default gen_random_uuid(),
  target_type text not null check (target_type in ('comment','agenda','action','activity','wist')),
  target_id uuid not null,
  member_id uuid not null references public.sr_members(id) on delete cascade,
  emoji text not null,
  created_at timestamptz not null default now(),
  unique (target_type, target_id, member_id, emoji)
);
create index sr_reactions_target_idx on public.sr_reactions (target_type, target_id);

create table public.sr_wist (
  id uuid primary key default gen_random_uuid(),
  body text not null,
  author_id uuid references public.sr_members(id) on delete set null,
  author_name text not null default '',
  created_at timestamptz not null default now()
);

alter table public.sr_agenda_items
  add column duration_min int check (duration_min is null or duration_min between 1 and 480),
  add column kind text not null default 'bespreken' check (kind in ('info','bespreken','besluit','rondvraag')),
  add column carried_count int not null default 0;

alter table public.sr_actions
  add column priority text not null default 'normaal' check (priority in ('hoog','normaal','laag')),
  add column waiting_on text not null default '',
  add column recurrence text not null default 'geen' check (recurrence in ('geen','wekelijks','maandelijks')),
  add column decision_id uuid references public.sr_decisions(id) on delete set null;

alter table public.sr_actions drop constraint if exists sr_actions_status_check;
alter table public.sr_actions add constraint sr_actions_status_check check (status in ('open','bezig','wacht','klaar'));

alter table public.sr_activities add column event_id uuid;
alter table public.sr_activity_items add column needed int not null default 1 check (needed between 1 and 50);

-- Bestaande besluiten (tekstlijst) overzetten naar de nieuwe besluitentabel.
insert into public.sr_decisions (meeting_id, text, sort)
select m.id, d.t, d.ord
from public.sr_meetings m, jsonb_array_elements_text(m.decisions) with ordinality as d(t, ord)
where jsonb_typeof(m.decisions) = 'array';
update public.sr_meetings set decisions = '[]'::jsonb;

alter table public.sr_settings enable row level security;
alter table public.sr_decisions enable row level security;
alter table public.sr_attendance enable row level security;
alter table public.sr_people enable row level security;
alter table public.sr_action_subtasks enable row level security;
alter table public.sr_attachments enable row level security;
alter table public.sr_reactions enable row level security;
alter table public.sr_wist enable row level security;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('sr-files', 'sr-files', true, 4194304, array['image/jpeg','image/png','image/webp','application/pdf'])
on conflict (id) do nothing;
insert into storage.buckets (id, name, public, file_size_limit)
values ('sr-backups', 'sr-backups', false, 52428800)
on conflict (id) do nothing;
