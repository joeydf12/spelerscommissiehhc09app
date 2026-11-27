-- Basis van de spelersraad-omgeving (overgenomen uit Supabase-project HHCdatabase).
create table public.sr_members (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  color text not null default '#166534',
  active boolean not null default true,
  sort int not null default 0,
  created_at timestamptz not null default now()
);

create table public.sr_meetings (
  id uuid primary key default gen_random_uuid(),
  meeting_date date not null,
  title text not null default 'Spelersraad overleg',
  status text not null default 'gepland' check (status in ('gepland','afgerond')),
  notes text not null default '',
  decisions jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.sr_agenda_items (
  id uuid primary key default gen_random_uuid(),
  meeting_id uuid references public.sr_meetings(id) on delete cascade,
  title text not null,
  description text not null default '',
  created_by uuid references public.sr_members(id) on delete set null,
  created_by_name text not null default '',
  discussed boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.sr_actions (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  assignee_id uuid references public.sr_members(id) on delete set null,
  meeting_id uuid references public.sr_meetings(id) on delete set null,
  deadline date,
  status text not null default 'open' check (status in ('open','bezig','klaar')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  done_at timestamptz
);

create table public.sr_comments (
  id uuid primary key default gen_random_uuid(),
  target_type text not null check (target_type in ('agenda','action')),
  target_id uuid not null,
  kind text not null default 'reactie' check (kind in ('update','reactie')),
  author_id uuid references public.sr_members(id) on delete set null,
  author_name text not null,
  body text not null,
  created_at timestamptz not null default now()
);
create index sr_comments_target_idx on public.sr_comments (target_type, target_id);
create index sr_agenda_meeting_idx on public.sr_agenda_items (meeting_id);
create index sr_actions_assignee_idx on public.sr_actions (assignee_id);

create table public.sr_log (
  id bigint generated always as identity primary key,
  actor text not null,
  action text not null,
  details text not null default '',
  created_at timestamptz not null default now()
);

-- Alle toegang loopt via de server (service role); anon heeft geen toegang.
alter table public.sr_members enable row level security;
alter table public.sr_meetings enable row level security;
alter table public.sr_agenda_items enable row level security;
alter table public.sr_actions enable row level security;
alter table public.sr_comments enable row level security;
alter table public.sr_log enable row level security;

insert into public.sr_members (name, color, sort) values
 ('Jan','#166534',1),('Johan','#1d4ed8',2),('Jeffrey','#b45309',3),('Remco','#7e22ce',4),
 ('Stef','#be123c',5),('Nancy','#0f766e',6),('Naomi','#c2410c',7),('Joey','#475569',8);
