-- Museum editorial overlay. Run after schema9.sql. The existing museum and
-- other account/curation privileges are intentionally unchanged.
begin;
create table if not exists public.museum_editors (
  id uuid primary key references auth.users(id) on delete cascade,
  assigned_at timestamptz not null default now()
);
create table if not exists public.museum_editorial (
  target text primary key,
  version int not null default 0,
  draft jsonb not null default '{"title":"","body":"","exhibits":[]}',
  published jsonb,
  updated_at timestamptz not null default now()
);
create table if not exists public.museum_editorial_history (
  target text not null references public.museum_editorial(target) on delete cascade,
  version int not null,
  operation text not null check (operation in ('save','publish','restore')),
  draft jsonb not null,
  published jsonb,
  changed_by uuid,
  changed_at timestamptz not null default now(),
  primary key (target, version)
);
alter table public.museum_editors enable row level security;
alter table public.museum_editorial enable row level security;
alter table public.museum_editorial_history enable row level security;
revoke all on public.museum_editors, public.museum_editorial, public.museum_editorial_history from public, anon, authenticated;

create or replace function public.museum_editor_account() returns jsonb
language sql stable security definer set search_path = '' as $$
 select jsonb_build_object('owner', auth.uid() is not null and public.is_admin(),
 'editor', auth.uid() is not null and (public.is_admin() or exists
 (select 1 from public.museum_editors where id = auth.uid())))
$$;
revoke all on function public.museum_editor_account() from public, anon, authenticated;
grant execute on function public.museum_editor_account() to authenticated;

create or replace function public.museum_editor_grant(p_email text,p_enabled boolean) returns boolean
language plpgsql security definer set search_path = '' as $$
declare u uuid;
begin
  if auth.uid() is null or not public.is_admin() then raise exception 'not_permitted'; end if;
  select id into u from auth.users where lower(email) = lower(trim(left(p_email,320))) limit 1;
  if u is null then return false; end if;
  if p_enabled is true then insert into public.museum_editors(id) values(u) on conflict do nothing;
  else delete from public.museum_editors where id=u; end if;
  return true;
end $$;
revoke all on function public.museum_editor_grant(text,boolean) from public, anon, authenticated;
grant execute on function public.museum_editor_grant(text,boolean) to authenticated;

-- Only project floors/rooms and existing approved author halls, never a
-- visitor hall, user ID, day room or other private namespace.
create or replace function public.museum_editorial_target(t text) returns boolean
language plpgsql stable security definer set search_path = '' as $$
begin
  if t is null or length(t)>50 then return false; end if;
  if t ~ '^(floor:(-1|17|43|551|inf)|book:(kv|pr|id|sv|dv|ot|se|n|kl|kr|bg|hb|hb2|co|wcl|wmk|wlib|wfight|wtop)|flat:(f1|f1b|f1h|f1k|f1v|f1w|f2|f2b|f2c|f2g|f2h|f2k|f2w|f3|f3hh|f3kt|f3r1|f3r2|f3r3))$' then return true; end if;
  if t !~ '^hall:[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$' then return false; end if;
  return exists(select 1 from public.spaces where id=substr(t,6)::uuid and kind='hall' and status='approved');
end $$;
revoke all on function public.museum_editorial_target(text) from public, anon, authenticated;

create or replace function public.museum_editorial_read(p_target text,p_editor boolean default false) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare s public.museum_editorial%rowtype;
begin
  if not public.museum_editorial_target(p_target) then return null; end if;
  select * into s from public.museum_editorial where target=p_target;
  if not p_editor then return s.published; end if;
  if not coalesce((public.museum_editor_account()->>'editor')::boolean,false)
    then raise exception 'not_permitted'; end if;
  return jsonb_build_object('version',coalesce(s.version,0),'draft',s.draft,'published',s.published,
   'history',coalesce((select jsonb_agg(to_jsonb(h) order by h.version desc) from
    (select version,operation,changed_at from public.museum_editorial_history where target=p_target order by version desc limit 30) h),'[]'));
end $$;
revoke all on function public.museum_editorial_read(text,boolean) from public, anon, authenticated;
grant execute on function public.museum_editorial_read(text,boolean) to anon, authenticated;

create or replace function public.museum_editorial_clean(d jsonb) returns jsonb
language plpgsql immutable set search_path = '' as $$
declare e jsonb; out_ jsonb := '[]'; asset text;
begin
  if d is null or jsonb_typeof(d)<>'object' or octet_length(d::text)>45000
    or jsonb_typeof(d->'exhibits') is distinct from 'array' or jsonb_array_length(d->'exhibits')>20
    then raise exception 'invalid_content'; end if;
  for e in select value from jsonb_array_elements(d->'exhibits') loop
    if jsonb_typeof(e)<>'object' or coalesce(trim(e->>'name'),'')='' then raise exception 'invalid_exhibit'; end if;
    asset:=coalesce(trim(e->>'asset'),'');
    -- Only public, already committed local images. No unsandboxed URL,
    -- signed private asset, remote tracking pixel or arbitrary markup.
    if asset<>'' and asset !~ '^img/([A-Za-z0-9_-]+/){0,4}[A-Za-z0-9_-]+[.](jpg|jpeg|png|webp|avif)$'
      then raise exception 'invalid_asset'; end if;
    out_ := out_ || jsonb_build_array(jsonb_build_object('name',left(trim(e->>'name'),120),
           'caption',left(coalesce(e->>'caption',''),1000),'asset',asset));
  end loop;
  return jsonb_build_object('title',left(trim(coalesce(d->>'title','')),120),
         'body',left(coalesce(d->>'body',''),6000),'exhibits',out_);
end $$;
revoke all on function public.museum_editorial_clean(jsonb) from public, anon, authenticated;

create or replace function public.museum_editorial_write(p_target text,p_expected int,p_action text,p_doc jsonb default null,p_revision int default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare s public.museum_editorial%rowtype; previous public.museum_editorial_history%rowtype;
begin
  if not coalesce((public.museum_editor_account()->>'editor')::boolean,false)
    then raise exception 'not_permitted'; end if;
  if not public.museum_editorial_target(p_target) or p_expected is null or p_expected < 0
    or p_action is null or p_action not in ('save','publish','restore') then raise exception 'invalid_target'; end if;
  insert into public.museum_editorial(target) values(p_target) on conflict do nothing;
  select * into s from public.museum_editorial where target=p_target for update;
  if s.version<>p_expected then raise exception 'edit_conflict'; end if;
  if p_action='restore' then
    select * into previous from public.museum_editorial_history where target=p_target and version=p_revision;
    if not found then raise exception 'missing_revision'; end if;
    -- Restore to a new draft and leave the visible version alone.
    s.draft:=previous.draft;
  else
    s.draft:=public.museum_editorial_clean(p_doc);
    if p_action='publish' then
      s.published:=case when s.draft='{"title":"","body":"","exhibits":[]}'::jsonb then null else s.draft end;
    end if;
  end if;
  update public.museum_editorial set draft=s.draft, published=s.published,
    version=s.version+1,updated_at=now() where target=p_target;
  insert into public.museum_editorial_history(target,version,operation,draft,published,changed_by)
    values(p_target,s.version+1,p_action,s.draft,s.published,auth.uid());
  return public.museum_editorial_read(p_target,true);
end $$;
revoke all on function public.museum_editorial_write(text,int,text,jsonb,int) from public, anon, authenticated;
grant execute on function public.museum_editorial_write(text,int,text,jsonb,int) to authenticated;
commit;
