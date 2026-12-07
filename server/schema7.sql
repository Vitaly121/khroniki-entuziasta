-- Заметки разработчика (F9 на сайте). Видит и пишет только администратор.
create table if not exists public.dev_notes (
  id text primary key,
  route text not null default '',
  text text not null default '' check (char_length(text) <= 4000),
  kind text not null default '',
  status text not null default 'new',
  marks jsonb not null default '[]'::jsonb,
  ctx jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.dev_notes enable row level security;
drop policy if exists dev_notes_admin on public.dev_notes;
create policy dev_notes_admin on public.dev_notes for all to authenticated using (public.is_admin()) with check (public.is_admin());
grant select, insert, update, delete on public.dev_notes to authenticated;
create or replace function public.dev_notes_touch() returns trigger language plpgsql as $$
begin new.updated_at := now(); return new; end $$;
drop trigger if exists dev_notes_touch on public.dev_notes;
create trigger dev_notes_touch before update on public.dev_notes for each row execute function public.dev_notes_touch();
