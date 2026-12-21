-- Этап 59: журнал сбоев и скорости у посетителей.
-- Сайт сам присылает сюда: ошибки страницы (kind='error') и один замер скорости за визит в музей (kind='perf').
-- Без личных данных: номер браузера (как в events), устройство, видеокарта, зал, версия сайта.
-- Пишут все (с ограничением 30 записей в минуту с одного браузера), читает и удаляет только администратор.
-- Хранится 90 дней. Запускать можно повторно.

create table if not exists public.client_log(
  id bigserial primary key,
  at timestamptz not null default now(),
  kind text not null check (kind in ('error','perf')),
  msg text not null default '' check (char_length(msg) <= 300),
  src text not null default '' check (char_length(src) <= 200),
  stack text not null default '' check (char_length(stack) <= 1500),
  route text not null default '' check (char_length(route) <= 80),
  hall text not null default '' check (char_length(hall) <= 40),
  dev text not null default '' check (char_length(dev) <= 160),
  gpu text not null default '' check (char_length(gpu) <= 120),
  ver text not null default '' check (char_length(ver) <= 20),
  fps real,
  q text not null default '' check (char_length(q) <= 12),
  data jsonb not null default '{}'::jsonb check (pg_column_size(data) <= 4000),
  vid text not null default '' check (char_length(vid) <= 24),
  uid uuid
);
create index if not exists client_log_at_idx on public.client_log(at desc);
create index if not exists client_log_kind_idx on public.client_log(kind, at desc);
create index if not exists client_log_vid_idx on public.client_log(vid, at desc);
alter table public.client_log enable row level security;
drop policy if exists client_log_insert on public.client_log;
drop policy if exists client_log_admin on public.client_log;
create policy client_log_insert on public.client_log for insert to anon, authenticated with check (true);
create policy client_log_admin on public.client_log for select to authenticated using (public.is_admin());
drop policy if exists client_log_del on public.client_log;
create policy client_log_del on public.client_log for delete to authenticated using (public.is_admin());
grant insert on public.client_log to anon, authenticated;
grant select, delete on public.client_log to authenticated;
grant usage on sequence public.client_log_id_seq to anon, authenticated;

create or replace function public.client_log_guard() returns trigger language plpgsql security definer set search_path=public as $$
begin
  new.uid := auth.uid(); new.at := now();
  if new.vid = '' or (select count(*) from public.client_log where vid = new.vid and at > now() - interval '1 minute') >= 30 then return null; end if;
  if random() < 0.01 then delete from public.client_log where at < now() - interval '90 days'; end if;
  return new;
end $$;
drop trigger if exists client_log_guard on public.client_log;
create trigger client_log_guard before insert on public.client_log for each row execute function public.client_log_guard();
revoke execute on function public.client_log_guard() from public, anon, authenticated;
