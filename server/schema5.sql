-- «Хроники энтузиаста»: этап 25 — «Мастерская автора». Дополнение к schema.sql … schema4.sql.
-- Вставьте целиком в Supabase → SQL Editor → Run. Повторный запуск безопасен.
-- Сайт работает и без этого файла: вкладки Мастерской, которым он нужен, пишут «нужен schema5.sql».
--
-- Что добавляет:
--   1. Кураторы — вторая роль: проверяют заявки посетителей и модерируют, но не меняют залы и предметы книги.
--      Владелец (public.is_admin()) остаётся как был. public.is_staff() = владелец или куратор.
--   2. История правок (edit_history): прежнее состояние предметов книги, оформления залов и залов автора перед каждой правкой и удалением.
--   3. Жалобы посетителей (reports) и блокировки (blocks). Заблокированный не может создавать и менять пространства, писать жалобы и записи.
--   4. Статистика (events): анонимные события — просмотр раздела, вход в зал, открытая карточка, пройденное обучение. Читают только владелец и кураторы.

-- ---------- 1. Кураторы ----------
create table if not exists public.curators(
  id uuid primary key references auth.users(id) on delete cascade,
  added_by uuid references auth.users(id) on delete set null,
  added_at timestamptz not null default now()
);
alter table public.curators enable row level security;
drop policy if exists curators_read on public.curators;
create policy curators_read on public.curators for select to authenticated using (id = auth.uid() or public.is_admin());
grant select on public.curators to authenticated;

create or replace function public.is_curator() returns boolean language sql stable security definer set search_path=public as
$$ select exists(select 1 from public.curators where id = auth.uid()) $$;
create or replace function public.is_staff() returns boolean language sql stable security definer set search_path=public as
$$ select public.is_admin() or public.is_curator() $$;

-- кто сейчас «команда сайта» (для значка у сообщений и проверки модерации в чате): только id, без почты
create or replace function public.staff_ids() returns table(id uuid, role text) language sql stable security definer set search_path=public as
$$ select id, 'owner'::text from public.admins union all select id, 'curator'::text from public.curators $$;
grant execute on function public.staff_ids() to anon, authenticated;

-- владелец назначает и снимает куратора по почте
create or replace function public.set_curator(p_email text, p_on boolean) returns text language plpgsql security definer set search_path=public, auth as $$
declare u uuid;
begin
  if not public.is_admin() then raise exception 'not_permitted'; end if;
  select id into u from auth.users where lower(email) = lower(trim(p_email)) limit 1;
  if u is null then return 'not_found'; end if;
  if p_on then insert into public.curators(id, added_by) values (u, auth.uid()) on conflict do nothing; return 'added';
  else delete from public.curators where id = u; return 'removed'; end if;
end $$;
revoke execute on function public.set_curator(text, boolean) from public, anon;
grant execute on function public.set_curator(text, boolean) to authenticated;

-- список команды для владельца: имя на сайте и почта
create or replace function public.list_staff() returns table(id uuid, role text, name text, email text) language sql stable security definer set search_path=public, auth as $$
  select s.id, s.role, coalesce(p.name, ''), coalesce(u.email, '')
  from public.staff_ids() s left join public.profiles p on p.id = s.id left join auth.users u on u.id = s.id
  where public.is_admin()
$$;
revoke execute on function public.list_staff() from public, anon;
grant execute on function public.list_staff() to authenticated;

-- куратор видит все пространства посетителей (в том числе на проверке) и их предметы
drop policy if exists spaces_read_curator on public.spaces;
create policy spaces_read_curator on public.spaces for select to authenticated using (public.is_curator());
drop policy if exists spaces_update_curator on public.spaces;
create policy spaces_update_curator on public.spaces for update to authenticated using (public.is_curator() and kind = 'visitor') with check (public.is_curator() and kind = 'visitor');
create or replace function public.space_visible(sid uuid) returns boolean language sql stable security definer set search_path=public as
$$ select exists(select 1 from public.spaces s where s.id = sid and (s.status = 'approved' or s.owner = auth.uid() or public.is_admin() or public.is_curator())) $$;

-- страж spaces (заменяет версию schema4.sql): добавлено — куратор в чужом пространстве посетителя меняет только статус и замечание
create or replace function public.spaces_guard() returns trigger language plpgsql security definer set search_path=public as $$
declare adm boolean := public.is_admin(); cur boolean := public.is_curator();
begin
  if tg_op = 'INSERT' then
    new.owner := auth.uid();
    new.created_at := now(); new.updated_at := now();
    if not adm then
      new.status := 'pending'; new.note := ''; new.kind := 'visitor'; new.hall := '{}'::jsonb;
      if (select count(*) from public.spaces where owner = auth.uid()) >= 3 then raise exception 'limit: 3 spaces per visitor'; end if;
      if not public.room_imgs_ok(new.room, auth.uid()::text) then raise exception 'not_permitted: image path'; end if;
    else
      if new.kind = 'hall' and (select count(*) from public.spaces where kind = 'hall') >= 40 then raise exception 'limit: 40 halls'; end if;
      if new.kind <> 'hall' then new.hall := '{}'::jsonb; end if;
    end if;
    return new;
  end if;
  new.id := old.id; new.owner := old.owner; new.created_at := old.created_at; new.updated_at := now();
  new.kind := old.kind;
  if new.kind <> 'hall' then new.hall := '{}'::jsonb; end if;
  if not adm then
    if cur and old.owner <> auth.uid() and old.kind = 'visitor' then
      new.title := old.title; new.descr := old.descr; new.room := old.room; new.floor := old.floor; new.hall := old.hall;
      if new.status not in ('pending','approved','hidden') then new.status := old.status; end if;
      return new;
    end if;
    new.note := old.note; new.hall := old.hall;
    if not public.room_imgs_ok(new.room, old.owner::text) then raise exception 'not_permitted: image path'; end if;
    if new.title is distinct from old.title or new.descr is distinct from old.descr or new.room is distinct from old.room or new.floor is distinct from old.floor then
      new.status := 'pending';
    elsif new.status = 'pending' and old.status = 'approved' then
      null;
    else
      new.status := old.status;
    end if;
  end if;
  return new;
end $$;
drop trigger if exists spaces_guard on public.spaces;
create trigger spaces_guard before insert or update on public.spaces for each row execute function public.spaces_guard();
revoke execute on function public.spaces_guard() from public, anon, authenticated;

-- ---------- 2. История правок ----------
create table if not exists public.edit_history(
  id bigserial primary key,
  tbl text not null,
  row_id text not null,
  op text not null,
  data jsonb,
  by uuid default auth.uid(),
  at timestamptz not null default now()
);
create index if not exists edit_history_row_idx on public.edit_history(tbl, row_id, at desc);
create index if not exists edit_history_at_idx on public.edit_history(at desc);
alter table public.edit_history enable row level security;
drop policy if exists ehist_read on public.edit_history;
create policy ehist_read on public.edit_history for select to authenticated using (public.is_admin());
grant select on public.edit_history to authenticated;

-- что было ДО правки (для INSERT data = null: «строки не было»). Хранится год.
create or replace function public.log_edit() returns trigger language plpgsql security definer set search_path=public as $$
declare rid text; d jsonb; is_hall boolean := true;
begin
  if tg_table_name = 'spaces' then
    is_hall := coalesce((case when tg_op = 'INSERT' then new.kind else old.kind end) = 'hall', false);
  elsif tg_table_name = 'space_objects' then
    is_hall := exists(select 1 from public.spaces s where s.id = (case when tg_op = 'INSERT' then new.space else old.space end) and s.kind = 'hall');
  end if;
  if not is_hall then return null; end if;
  if tg_op = 'INSERT' then rid := new.id::text; d := null; else rid := old.id::text; d := to_jsonb(old); end if;
  if tg_op = 'UPDATE' and to_jsonb(old) - 'updated_at' - 'updated_by' = to_jsonb(new) - 'updated_at' - 'updated_by' then return null; end if;
  insert into public.edit_history(tbl, row_id, op, data, by) values (tg_table_name, rid, tg_op, d, auth.uid());
  delete from public.edit_history where at < now() - interval '365 days';
  return null;
end $$;
revoke execute on function public.log_edit() from public, anon, authenticated;
drop trigger if exists log_edit on public.obj_edits;
create trigger log_edit after insert or update or delete on public.obj_edits for each row execute function public.log_edit();
drop trigger if exists log_edit on public.hall_styles;
create trigger log_edit after insert or update or delete on public.hall_styles for each row execute function public.log_edit();
drop trigger if exists log_edit on public.spaces;
create trigger log_edit after insert or update or delete on public.spaces for each row execute function public.log_edit();
drop trigger if exists log_edit on public.space_objects;
create trigger log_edit after insert or update or delete on public.space_objects for each row execute function public.log_edit();

-- ---------- 3. Блокировки и жалобы ----------
create table if not exists public.blocks(
  user_id uuid primary key references auth.users(id) on delete cascade,
  until timestamptz,
  reason text not null default '' check (char_length(reason) <= 300),
  by uuid references auth.users(id) on delete set null,
  at timestamptz not null default now()
);
alter table public.blocks enable row level security;
drop policy if exists blocks_read on public.blocks;
drop policy if exists blocks_write on public.blocks;
create policy blocks_read on public.blocks for select using (true);
create policy blocks_write on public.blocks for all to authenticated using (public.is_staff()) with check (public.is_staff() and user_id not in (select id from public.staff_ids()));
grant select on public.blocks to anon, authenticated;
grant insert, update, delete on public.blocks to authenticated;

create or replace function public.is_blocked() returns boolean language sql stable security definer set search_path=public as
$$ select exists(select 1 from public.blocks where user_id = auth.uid() and (until is null or until > now())) $$;

-- «ограничивающие» политики: складываются с прежними через И — заблокированный ничего не создаёт и не меняет
drop policy if exists spaces_not_blocked_ins on public.spaces;
create policy spaces_not_blocked_ins on public.spaces as restrictive for insert to authenticated with check (not public.is_blocked());
drop policy if exists spaces_not_blocked_upd on public.spaces;
create policy spaces_not_blocked_upd on public.spaces as restrictive for update to authenticated using (not public.is_blocked());
drop policy if exists sobj_not_blocked_ins on public.space_objects;
create policy sobj_not_blocked_ins on public.space_objects as restrictive for insert to authenticated with check (not public.is_blocked());
drop policy if exists sobj_not_blocked_upd on public.space_objects;
create policy sobj_not_blocked_upd on public.space_objects as restrictive for update to authenticated using (not public.is_blocked());
drop policy if exists docs_not_blocked_ins on public.docs;
create policy docs_not_blocked_ins on public.docs as restrictive for insert to authenticated with check (not public.is_blocked());
drop policy if exists docs_not_blocked_upd on public.docs;
create policy docs_not_blocked_upd on public.docs as restrictive for update to authenticated using (not public.is_blocked());

create table if not exists public.reports(
  id bigserial primary key,
  at timestamptz not null default now(),
  by uuid default auth.uid() references auth.users(id) on delete set null,
  kind text not null check (kind in ('space','chat','user','other')),
  target text not null default '' check (char_length(target) <= 120),
  excerpt text not null default '' check (char_length(excerpt) <= 400),
  reason text not null default '' check (char_length(reason) <= 500),
  status text not null default 'open' check (status in ('open','done','rejected')),
  handled_by uuid references auth.users(id) on delete set null
);
create index if not exists reports_status_idx on public.reports(status, at desc);
alter table public.reports enable row level security;
drop policy if exists reports_insert on public.reports;
drop policy if exists reports_read on public.reports;
drop policy if exists reports_update on public.reports;
create policy reports_insert on public.reports for insert to authenticated with check (by = auth.uid() and not public.is_blocked() and status = 'open');
create policy reports_read on public.reports for select to authenticated using (public.is_staff() or by = auth.uid());
create policy reports_update on public.reports for update to authenticated using (public.is_staff()) with check (public.is_staff());
grant select, insert, update on public.reports to authenticated;
grant usage on sequence public.reports_id_seq to authenticated;
-- не больше 20 жалоб в сутки от одного человека
create or replace function public.reports_guard() returns trigger language plpgsql security definer set search_path=public as $$
begin
  if (select count(*) from public.reports where by = auth.uid() and at > now() - interval '1 day') >= 20 then raise exception 'limit: reports'; end if;
  return new;
end $$;
drop trigger if exists reports_guard on public.reports;
create trigger reports_guard before insert on public.reports for each row execute function public.reports_guard();
revoke execute on function public.reports_guard() from public, anon, authenticated;

-- ---------- 4. Статистика ----------
create table if not exists public.events(
  id bigserial primary key,
  at timestamptz not null default now(),
  kind text not null check (kind in ('view','hall','obj','onboard','signup','space','lift')),
  ref text not null default '' check (char_length(ref) <= 80),
  vid text not null default '' check (char_length(vid) <= 24),
  uid uuid
);
create index if not exists events_at_idx on public.events(at desc);
create index if not exists events_kind_idx on public.events(kind, at desc);
alter table public.events enable row level security;
drop policy if exists events_insert on public.events;
drop policy if exists events_read on public.events;
create policy events_insert on public.events for insert to anon, authenticated with check (true);
create policy events_read on public.events for select to authenticated using (public.is_staff());
grant insert on public.events to anon, authenticated;
grant select on public.events to authenticated;
grant usage on sequence public.events_id_seq to anon, authenticated;
-- uid ставит база; не больше 120 событий в минуту с одного браузера; хранится 400 дней
create or replace function public.events_guard() returns trigger language plpgsql security definer set search_path=public as $$
begin
  new.uid := auth.uid(); new.at := now();
  if new.vid = '' or (select count(*) from public.events where vid = new.vid and at > now() - interval '1 minute') >= 120 then return null; end if;
  if random() < 0.002 then delete from public.events where at < now() - interval '400 days'; end if;
  return new;
end $$;
drop trigger if exists events_guard on public.events;
create trigger events_guard before insert on public.events for each row execute function public.events_guard();
revoke execute on function public.events_guard() from public, anon, authenticated;

-- сводка для Мастерской за N дней
create or replace function public.stats_summary(p_days int default 30) returns jsonb language plpgsql stable security definer set search_path=public, auth as $$
declare d int := greatest(1, least(coalesce(p_days, 30), 365)); since timestamptz := now() - make_interval(days => d); r jsonb;
begin
  if not public.is_staff() then raise exception 'not_permitted'; end if;
  select jsonb_build_object(
    'days', d,
    'visitors', (select count(distinct vid) from public.events where at > since),
    'views', (select count(*) from public.events where at > since and kind = 'view'),
    'signups', (select count(*) from auth.users where created_at > since),
    'users', (select count(*) from auth.users),
    'onboard', (select count(distinct vid) from public.events where at > since and kind = 'onboard' and ref = 'done'),
    'onboard_open', (select count(distinct vid) from public.events where at > since and kind = 'onboard' and ref = 'open'),
    'by_day', coalesce((select jsonb_agg(x order by x->>'d') from (select jsonb_build_object('d', to_char(date_trunc('day', at), 'YYYY-MM-DD'), 'v', count(distinct vid), 'n', count(*)) x from public.events where at > since group by date_trunc('day', at)) t), '[]'::jsonb),
    'pages', coalesce((select jsonb_agg(jsonb_build_object('ref', ref, 'n', n) order by n desc) from (select ref, count(*) n from public.events where at > since and kind = 'view' group by ref order by n desc limit 15) t), '[]'::jsonb),
    'halls', coalesce((select jsonb_agg(jsonb_build_object('ref', ref, 'n', n) order by n desc) from (select ref, count(*) n from public.events where at > since and kind = 'hall' group by ref order by n desc limit 20) t), '[]'::jsonb),
    'objs', coalesce((select jsonb_agg(jsonb_build_object('ref', ref, 'n', n) order by n desc) from (select ref, count(*) n from public.events where at > since and kind = 'obj' group by ref order by n desc limit 20) t), '[]'::jsonb),
    'spaces', coalesce((select jsonb_object_agg(status, n) from (select status, count(*) n from public.spaces where kind = 'visitor' group by status) t), '{}'::jsonb)
  ) into r;
  return r;
end $$;
revoke execute on function public.stats_summary(int) from public, anon;
grant execute on function public.stats_summary(int) to authenticated;

-- Проверка после запуска (необязательно):
-- select * from public.staff_ids();
-- select public.stats_summary(7);
-- Назначить куратора (или в Мастерской → Команда): select public.set_curator('почта@пример', true);
