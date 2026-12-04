-- Notities per agendapunt, ingevuld door de voorzitter tijdens de vergadering (pagina /beheerder).
alter table public.sr_agenda_items
  add column if not exists notes text not null default '',
  add column if not exists notes_updated_at timestamptz;
