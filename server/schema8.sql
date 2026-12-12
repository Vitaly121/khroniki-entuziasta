-- Этап 37: личный музей — вещи (Галерея года, комнаты людей, Вершина), близкие, ключи агента дня.
-- Выполнить один раз в Supabase → SQL Editor. Повторный запуск безопасен.
create extension if not exists pgcrypto with schema extensions;

-- вещи
create table if not exists public.museum_items (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null default auth.uid() references auth.users(id) on delete cascade,
  host uuid,
  zone text not null check (zone in ('day','person','summit','hall')),
  zkey text not null default '',
  slot text not null default '',
  kind text not null check (kind in ('photo','thought','message','object','idea','line','audio','place','note')),
  text text not null default '' check (char_length(text) <= 4000),
  caption text not null default '' check (char_length(caption) <= 300),
  who text not null default '' check (char_length(who) <= 120),
  at timestamptz,
  file text not null default '',
  mime text not null default '',
  access text not null default 'private' check (access in ('private','close','all')),
  status text not null default 'published' check (status in ('pending','published','rejected')),
  by text not null default 'owner' check (by in ('owner','agent','visitor')),
  from_owner boolean not null default true,
  source_id text not null default '',
  pos jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.museum_items add column if not exists host uuid;
update public.museum_items set host = owner where host is null;
alter table public.museum_items alter column host set default auth.uid();
alter table public.museum_items alter column host set not null;
create index if not exists museum_items_zone on public.museum_items (host, zone, zkey);
create unique index if not exists museum_items_src on public.museum_items (host, zone, zkey, source_id) where source_id <> '';

-- близкие: кто видит вещи с доступом «близкие»
create table if not exists public.museum_close (
  owner uuid not null default auth.uid() references auth.users(id) on delete cascade,
  email text not null check (char_length(email) <= 200),
  primary key (owner, email)
);

-- люди: комнаты родных и друзей
create table if not exists public.museum_people (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  kind text not null default 'family' check (kind in ('family','friend')),
  years text not null default '' check (char_length(years) <= 40),
  template text not null default 'kitchen' check (template in ('kitchen','study','garage','balcony','workshop')),
  about text not null default '' check (char_length(about) <= 2000),
  gone boolean not null default false,
  invited text[] not null default '{}',
  access text not null default 'private' check (access in ('private','close','all')),
  room int check (room between 0 and 11),
  created_at timestamptz not null default now()
);
alter table public.museum_people add column if not exists room int;

-- ключи агента дня (храним только хэш)
create table if not exists public.agent_keys (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null default 'Агент дня',
  key_hash text not null unique,
  created_at timestamptz not null default now(),
  last_used timestamptz,
  revoked_at timestamptz
);

-- файлы, которые прислал агент (base64 → bytea), до 3 МБ
create table if not exists public.item_blobs (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null references auth.users(id) on delete cascade,
  mime text not null,
  data bytea not null,
  created_at timestamptz not null default now()
);

create or replace function public.museum_can_see(o uuid, acc text, st text) returns boolean language sql stable security definer set search_path=public as $$
  select o = auth.uid()
      or (st = 'published' and acc = 'all')
      or (st = 'published' and acc = 'close' and exists (select 1 from museum_close c where c.owner = o and lower(c.email) = lower(coalesce(auth.jwt()->>'email',''))))
$$;

alter table public.museum_items enable row level security;
alter table public.museum_close enable row level security;
alter table public.museum_people enable row level security;
alter table public.agent_keys enable row level security;
alter table public.item_blobs enable row level security;

drop policy if exists mi_sel on public.museum_items;
create policy mi_sel on public.museum_items for select using (owner = auth.uid() or public.museum_can_see(host, access, status) or (public.is_admin() and access = 'all'));
drop policy if exists mi_ins on public.museum_items;
create policy mi_ins on public.museum_items for insert to authenticated with check (
  owner = auth.uid() and (
    (host = auth.uid() and by = 'owner' and (public.is_admin() or access <> 'all' or status = 'pending'))
    or (host <> auth.uid() and by = 'visitor' and status = 'pending' and zone = 'person' and exists (
      select 1 from public.museum_people p where p.id::text = zkey and p.owner = host
        and lower(coalesce(auth.jwt()->>'email','')) = any (select lower(x) from unnest(p.invited) x)))));
drop policy if exists mi_upd on public.museum_items;
create policy mi_upd on public.museum_items for update to authenticated using (host = auth.uid() or (public.is_admin() and access = 'all'))
  with check (public.is_admin() or (host = auth.uid() and (access <> 'all' or status <> 'published')));
drop policy if exists mi_del on public.museum_items;
create policy mi_del on public.museum_items for delete to authenticated using (host = auth.uid() or (owner = auth.uid() and status = 'pending') or public.is_admin());

drop policy if exists mc_all on public.museum_close;
create policy mc_all on public.museum_close for all to authenticated using (owner = auth.uid()) with check (owner = auth.uid());

drop policy if exists mp_sel on public.museum_people;
create policy mp_sel on public.museum_people for select using (owner = auth.uid() or access = 'all'
  or lower(coalesce(auth.jwt()->>'email','')) = any (select lower(x) from unnest(invited) x)
  or (access = 'close' and exists (select 1 from museum_close c where c.owner = museum_people.owner and lower(c.email) = lower(coalesce(auth.jwt()->>'email','')))));
drop policy if exists mp_mod on public.museum_people;
create policy mp_mod on public.museum_people for all to authenticated using (owner = auth.uid()) with check (owner = auth.uid());

drop policy if exists ak_sel on public.agent_keys;
create policy ak_sel on public.agent_keys for select to authenticated using (owner = auth.uid());
drop policy if exists ak_upd on public.agent_keys;
create policy ak_upd on public.agent_keys for update to authenticated using (owner = auth.uid()) with check (owner = auth.uid());

drop policy if exists ib_sel on public.item_blobs;
create policy ib_sel on public.item_blobs for select to authenticated using (owner = auth.uid());
drop policy if exists ib_del on public.item_blobs;
create policy ib_del on public.item_blobs for delete to authenticated using (owner = auth.uid());

grant select, insert, update, delete on public.museum_items, public.museum_close, public.museum_people to authenticated;
grant select on public.museum_items, public.museum_people to anon;
grant select, update on public.agent_keys to authenticated;
grant select, delete on public.item_blobs to authenticated;

create or replace function public.museum_items_touch() returns trigger language plpgsql as $$ begin new.updated_at := now(); return new; end $$;
drop trigger if exists museum_items_touch on public.museum_items;
create trigger museum_items_touch before update on public.museum_items for each row execute function public.museum_items_touch();

-- приватное хранилище файлов: папка = id владельца; чужие видят файл, только если вещь им открыта
insert into storage.buckets (id, name, public) values ('personal','personal',false) on conflict (id) do nothing;
drop policy if exists personal_ins on storage.objects;
create policy personal_ins on storage.objects for insert to authenticated with check (bucket_id = 'personal' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists personal_del on storage.objects;
create policy personal_del on storage.objects for delete to authenticated using (bucket_id = 'personal' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists personal_sel on storage.objects;
create policy personal_sel on storage.objects for select using (bucket_id = 'personal' and (
  (storage.foldername(name))[1] = coalesce(auth.uid()::text,'-')
  or exists (select 1 from public.museum_items i where i.file = 'personal:' || storage.objects.name and (i.host = auth.uid() or public.museum_can_see(i.host, i.access, i.status)))));

-- ключ агента: создаётся на сайте, показывается один раз
create or replace function public.agent_key_create(p_name text default 'Агент дня') returns text language plpgsql security definer set search_path=public, extensions as $$
declare k text;
begin
  if auth.uid() is null then raise exception 'not_signed_in'; end if;
  k := 'mz_' || encode(gen_random_bytes(24),'hex');
  insert into agent_keys(owner, name, key_hash) values (auth.uid(), left(coalesce(p_name,'Агент дня'),60), encode(digest(k,'sha256'),'hex'));
  return k;
end $$;
grant execute on function public.agent_key_create(text) to authenticated;

create or replace function public.agent_owner(p_key text) returns uuid language plpgsql security definer set search_path=public, extensions as $$
declare o uuid;
begin
  update agent_keys set last_used = now() where key_hash = encode(digest(coalesce(p_key,''),'sha256'),'hex') and revoked_at is null returning owner into o;
  if o is null then raise exception 'bad_key' using errcode = '28000'; end if;
  return o;
end $$;

create or replace function public.agent_slots() returns jsonb language sql immutable as $$
  select '{"window":1,"wall":12,"lectern":5,"desk":5,"pedestal":1,"door":1,"audio":3,"note":1}'::jsonb
$$;

create or replace function public.agent_day_get(p_key text, p_date date) returns jsonb language plpgsql security definer set search_path=public as $$
declare o uuid := agent_owner(p_key); r jsonb; s jsonb := '{}'::jsonb; k text;
begin
  for k in select jsonb_object_keys(agent_slots()) loop
    s := s || jsonb_build_object(k, jsonb_build_object('max', (agent_slots()->>k)::int,
      'used', (select count(*) from museum_items where host=o and zone='day' and zkey=p_date::text and slot=k and status<>'rejected')));
  end loop;
  select coalesce(jsonb_agg(jsonb_build_object('id',id,'slot',slot,'kind',kind,'by',by,'status',status,'caption',caption,'text',left(text,200),'who',who,'at',at,'source_id',source_id) order by created_at),'[]'::jsonb)
    into r from museum_items where host=o and zone='day' and zkey=p_date::text and status<>'rejected';
  return jsonb_build_object('date',p_date,'slots',s,'items',r);
end $$;

create or replace function public.agent_upload(p_key text, p_mime text, p_b64 text) returns jsonb language plpgsql security definer set search_path=public as $$
declare o uuid := agent_owner(p_key); b bytea; i uuid;
begin
  if p_mime not in ('image/jpeg','image/png','image/webp','audio/mpeg','audio/mp4','audio/ogg','audio/webm') then raise exception 'bad_type'; end if;
  b := decode(p_b64,'base64');
  if octet_length(b) > 3*1024*1024 then raise exception 'too_large' using errcode = '22001'; end if;
  insert into item_blobs(owner,mime,data) values (o,p_mime,b) returning id into i;
  return jsonb_build_object('file_id','blob:'||i,'bytes',octet_length(b));
end $$;

create or replace function public.agent_add_items(p_key text, p_date date, p_items jsonb) returns jsonb language plpgsql security definer set search_path=public as $$
declare o uuid := agent_owner(p_key); it jsonb; sl text; n int; added int := 0; skipped jsonb := '[]'::jsonb; nid uuid; ids jsonb := '[]'::jsonb;
begin
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) > 40 then raise exception 'bad_items'; end if;
  for it in select * from jsonb_array_elements(p_items) loop
    sl := coalesce(it->>'slot','');
    if not (agent_slots() ? sl) then skipped := skipped || jsonb_build_object('slot',sl,'why','bad_slot'); continue; end if;
    select count(*) into n from museum_items where host=o and zone='day' and zkey=p_date::text and slot=sl and status<>'rejected';
    if n >= (agent_slots()->>sl)::int then skipped := skipped || jsonb_build_object('slot',sl,'why','slot_full'); continue; end if;
    if coalesce(it->>'source_id','') <> '' and exists (select 1 from museum_items where host=o and zone='day' and zkey=p_date::text and source_id=it->>'source_id') then
      skipped := skipped || jsonb_build_object('source_id',it->>'source_id','why','duplicate'); continue; end if;
    if coalesce(it->>'file_id','') like 'blob:%' and not exists (select 1 from item_blobs where owner=o and id::text = substr(it->>'file_id',6)) then
      skipped := skipped || jsonb_build_object('file_id',it->>'file_id','why','bad_file'); continue; end if;
    insert into museum_items(owner,host,zone,zkey,slot,kind,text,caption,who,at,file,access,status,by,from_owner,source_id)
      values (o,o,'day',p_date::text,sl,coalesce(nullif(it->>'kind',''),'note'),left(coalesce(it->>'text',''),4000),left(coalesce(it->>'caption',''),300),left(coalesce(it->>'who',''),120),
        nullif(it->>'at','')::timestamptz,coalesce(it->>'file_id',''),'private','pending','agent',coalesce(it->>'from','')='owner_answer',coalesce(it->>'source_id',''))
      returning id into nid;
    added := added + 1; ids := ids || to_jsonb(nid::text);
  end loop;
  return jsonb_build_object('added',added,'ids',ids,'skipped',skipped,'status','pending');
end $$;

create or replace function public.agent_patch(p_key text, p_id uuid, p_patch jsonb) returns jsonb language plpgsql security definer set search_path=public as $$
declare o uuid := agent_owner(p_key);
begin
  update museum_items set text = coalesce(left(p_patch->>'text',4000), text), caption = coalesce(left(p_patch->>'caption',300), caption), slot = coalesce(p_patch->>'slot', slot)
    where id = p_id and host = o and by = 'agent' and status = 'pending';
  if not found then raise exception 'not_yours'; end if;
  return jsonb_build_object('ok',true);
end $$;

create or replace function public.agent_delete(p_key text, p_id uuid) returns jsonb language plpgsql security definer set search_path=public as $$
declare o uuid := agent_owner(p_key);
begin
  delete from museum_items where id = p_id and host = o and by = 'agent' and status = 'pending';
  if not found then raise exception 'not_yours'; end if;
  return jsonb_build_object('ok',true);
end $$;

-- сайт: файл агента (base64) — только владельцу
create or replace function public.museum_blob(p_id uuid) returns jsonb language sql stable security definer set search_path=public as $$
  select jsonb_build_object('mime',b.mime,'b64',encode(b.data,'base64')) from item_blobs b where b.id = p_id and (b.owner = auth.uid()
    or exists (select 1 from museum_items i where i.file = 'blob:' || b.id::text and public.museum_can_see(i.host, i.access, i.status)))
$$;

-- журнал правок вещей и откат (видит хозяин музея)
create table if not exists public.museum_log (
  id bigserial primary key,
  host uuid not null,
  item_id uuid not null,
  op text not null,
  old jsonb,
  by_user uuid default auth.uid(),
  at timestamptz not null default now()
);
alter table public.museum_log enable row level security;
drop policy if exists ml_sel on public.museum_log;
create policy ml_sel on public.museum_log for select to authenticated using (host = auth.uid() or public.is_admin());
grant select on public.museum_log to authenticated;
create or replace function public.museum_log_trg() returns trigger language plpgsql security definer set search_path=public as $$
begin
  if tg_op = 'UPDATE' and old.pos is distinct from new.pos and old.text = new.text and old.caption = new.caption and old.access = new.access and old.status = new.status and old.slot = new.slot then
    if exists (select 1 from museum_log where item_id = old.id and op = 'move' and at > now() - interval '2 minutes') then return new; end if;
    insert into museum_log(host,item_id,op,old) values (old.host, old.id, 'move', to_jsonb(old)); return new;
  end if;
  insert into museum_log(host,item_id,op,old) values (old.host, old.id, lower(tg_op), to_jsonb(old));
  if tg_op = 'DELETE' then return old; end if; return new;
end $$;
drop trigger if exists museum_log_trg on public.museum_items;
create trigger museum_log_trg after update or delete on public.museum_items for each row execute function public.museum_log_trg();

-- откат: вернуть вещь к записи журнала (только хозяин музея или админ)
create or replace function public.museum_restore(p_log bigint) returns jsonb language plpgsql security definer set search_path=public as $$
declare l museum_log; r museum_items;
begin
  select * into l from museum_log where id = p_log;
  if l.id is null or not (l.host = auth.uid() or is_admin()) then raise exception 'not_yours'; end if;
  r := jsonb_populate_record(null::museum_items, l.old);
  insert into museum_items select r.* on conflict (id) do update set zone=excluded.zone, zkey=excluded.zkey, slot=excluded.slot, kind=excluded.kind, text=excluded.text, caption=excluded.caption,
    who=excluded.who, at=excluded.at, file=excluded.file, mime=excluded.mime, access=excluded.access, status=excluded.status, pos=excluded.pos;
  return jsonb_build_object('ok',true,'id',r.id);
end $$;
grant execute on function public.museum_restore(bigint) to authenticated;

-- открытый год автора сайта: вещи админов с доступом «все» и одобренные
create or replace function public.museum_public(p_zone text, p_zkey text default null, p_like text default null) returns setof public.museum_items
language sql stable security definer set search_path=public as $$
  select i.* from museum_items i where i.zone = p_zone and i.access = 'all' and i.status = 'published'
    and i.host in (select id from admins)
    and (p_zkey is null or i.zkey = p_zkey) and (p_like is null or i.zkey like p_like)
  order by i.at nulls last, i.created_at limit 500
$$;
grant execute on function public.museum_public(text,text,text) to anon, authenticated;

grant execute on function public.agent_day_get(text,date), public.agent_upload(text,text,text), public.agent_add_items(text,date,jsonb), public.agent_patch(text,uuid,jsonb), public.agent_delete(text,uuid) to anon, authenticated;
grant execute on function public.museum_blob(uuid) to anon, authenticated;
revoke execute on function public.agent_owner(text) from anon, authenticated, public;
