-- «Хроники энтузиаста»: этап 27 — ролики в повествовании. Дополнение к schema.sql … schema5.sql (schema5 нужен раньше: история правок).
-- Вставьте целиком в Supabase → SQL Editor → Run. Повторный запуск безопасен.
--
-- story_media — ролики YouTube и Instagram, которые автор прикрепляет к записям книги (n — номер записи)
-- или к месяцу (ym — год*100+месяц), с подписью и комментариями персонажей. Читают все, пишет только владелец сайта.

create table if not exists public.story_media(
  id uuid primary key default gen_random_uuid(),
  n int,
  ym int check (ym is null or (ym between 202001 and 203512)),
  url text not null check (char_length(url) between 10 and 400 and url ~ '^https://'),
  title text not null default '' check (char_length(title) <= 160),
  who text not null default '' check (char_length(who) <= 60),
  note text not null default '' check (char_length(note) <= 1200),
  comments jsonb not null default '[]'::jsonb check (jsonb_typeof(comments) = 'array' and pg_column_size(comments) < 12000),
  sort int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists story_media_n_idx on public.story_media(n, sort);
alter table public.story_media enable row level security;
drop policy if exists story_media_read on public.story_media;
drop policy if exists story_media_write on public.story_media;
create policy story_media_read on public.story_media for select using (true);
create policy story_media_write on public.story_media for all to authenticated using (public.is_admin()) with check (public.is_admin());
grant select on public.story_media to anon, authenticated;
grant insert, update, delete on public.story_media to authenticated;

create or replace function public.story_media_touch() returns trigger language plpgsql as $$
begin new.updated_at := now(); return new; end $$;
drop trigger if exists story_media_touch on public.story_media;
create trigger story_media_touch before update on public.story_media for each row execute function public.story_media_touch();

-- в «Историю» Мастерской (функция log_edit — из schema5.sql)
do $$ begin
  if exists (select 1 from pg_proc where proname = 'log_edit') then
    execute 'drop trigger if exists log_edit on public.story_media';
    execute 'create trigger log_edit after insert or update or delete on public.story_media for each row execute function public.log_edit()';
  end if;
end $$;
