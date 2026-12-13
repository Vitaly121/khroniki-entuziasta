-- Private editorial raster images for project rooms/halls (not personal rooms).
-- Requires schema10.sql and does not change the scoped editor role.
begin;

create table if not exists public.museum_card_assets (
  id uuid primary key default pg_catalog.gen_random_uuid(),
  target text not null,
  mime text not null check (mime in ('image/jpeg','image/png','image/webp')),
  bytes bytea not null check (octet_length(bytes) between 16 and 524288),
  uploaded_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists museum_card_assets_target on public.museum_card_assets(target);
alter table public.museum_card_assets enable row level security;
revoke all on public.museum_card_assets from public, anon, authenticated;

create or replace function public.museum_card_asset_target(t text) returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(t ~ '^(book|flat|hall):' and public.museum_editorial_target(t),false)
$$;
revoke all on function public.museum_card_asset_target(text) from public, anon, authenticated;

create or replace function public.museum_card_asset_put(p_target text,p_mime text,p_b64 text) returns text
language plpgsql security definer set search_path = '' as $$
declare blob_ bytea; id_ uuid;
begin
  if not coalesce((public.museum_editor_account()->>'editor')::boolean,false)
    then raise exception 'not_permitted'; end if;
  if not public.museum_card_asset_target(p_target) then raise exception 'asset_not_allowed'; end if;
  if p_mime is null or p_mime not in ('image/jpeg','image/png','image/webp') or p_b64 is null
    then raise exception 'asset_invalid_file'; end if;
  if octet_length(p_b64)>699052 then raise exception 'asset_too_large'; end if;
  if p_b64 !~ '^[A-Za-z0-9+/]+={0,2}$' then raise exception 'asset_invalid_file'; end if;
  begin blob_ := decode(p_b64,'base64');
  exception when invalid_parameter_value then raise exception 'asset_invalid_file'; end;
  if octet_length(blob_)>524288 then raise exception 'asset_too_large'; end if;
  if octet_length(blob_)<16
     or not (case p_mime
       when 'image/jpeg' then pg_catalog.substr(blob_,1,3)=decode('ffd8ff','hex')
         and pg_catalog.substr(blob_,octet_length(blob_)-1,2)=decode('ffd9','hex')
       when 'image/png' then pg_catalog.substr(blob_,1,16)=decode('89504e470d0a1a0a0000000d49484452','hex')
       when 'image/webp' then pg_catalog.substr(blob_,1,4)=decode('52494646','hex')
         and pg_catalog.substr(blob_,9,4)=decode('57454250','hex')
         and pg_catalog.substr(blob_,13,4) in (decode('56503820','hex'),decode('5650384c','hex'),decode('56503858','hex'))
       else false end)
    then raise exception 'asset_invalid_file'; end if;

  -- Reuse identical uploads for a room, including a retry after a lost response.
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_target,13));
  select a.id into id_ from public.museum_card_assets a where a.target=p_target and a.mime=p_mime and a.bytes=blob_ limit 1;
  if id_ is null then
    if (select count(*) from public.museum_card_assets a where a.target=p_target)>=64
      then raise exception 'asset_room_limit'; end if;
    insert into public.museum_card_assets(target,mime,bytes,uploaded_by)
      values(p_target,p_mime,blob_,auth.uid()) returning id into id_;
  end if;
  return 'dbimg:'||id_::text;
end $$;
revoke all on function public.museum_card_asset_put(text,text,text) from public, anon, authenticated;
grant execute on function public.museum_card_asset_put(text,text,text) to authenticated;

-- Called by POST RPC, never a public or signed Storage URL. The public check
-- uses the current published document, not its draft or version history.
create or replace function public.museum_card_asset_get(p_target text,p_asset text,p_editor boolean default false) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare result jsonb;
begin
  if p_asset is null or p_asset !~ '^dbimg:[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$'
    or not public.museum_card_asset_target(p_target) then return null; end if;
  if p_editor is true then
    if not coalesce((public.museum_editor_account()->>'editor')::boolean,false)
      then raise exception 'not_permitted'; end if;
  elsif not exists (
    select 1 from public.museum_editorial d where d.target=p_target
      and (d.published->'exhibits') @> jsonb_build_array(jsonb_build_object('asset',p_asset))
  ) then return null; end if;
  select jsonb_build_object('mime',a.mime,'b64',replace(encode(a.bytes,'base64'),chr(10),'')) into result
    from public.museum_card_assets a where a.target=p_target and a.id=substr(p_asset,7)::uuid;
  return result;
end $$;
revoke all on function public.museum_card_asset_get(text,text,boolean) from public, anon, authenticated;
grant execute on function public.museum_card_asset_get(text,text,boolean) to anon, authenticated;

-- Keep schema10's existing document normalizer and allow the new opaque
-- identifier syntactically; the trigger below validates it against its hall.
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
    if asset<>'' and asset !~ '^img/([A-Za-z0-9_-]+/){0,4}[A-Za-z0-9_-]+[.](jpg|jpeg|png|webp|avif)$'
      and asset !~ '^dbimg:[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$'
      then raise exception 'invalid_asset'; end if;
    out_ := out_ || jsonb_build_array(jsonb_build_object('name',left(trim(e->>'name'),120),
           'caption',left(coalesce(e->>'caption',''),1000),'asset',asset));
  end loop;
  return jsonb_build_object('title',left(trim(coalesce(d->>'title','')),120),
         'body',left(coalesce(d->>'body',''),6000),'exhibits',out_);
end $$;
revoke all on function public.museum_editorial_clean(jsonb) from public, anon, authenticated;

create or replace function public.museum_card_asset_guard() returns trigger
language plpgsql set search_path = '' as $$
declare a text;
begin
  for a in select q.el->>'asset'
    from jsonb_array_elements(coalesce(new.draft->'exhibits','[]')||coalesce(new.published->'exhibits','[]')) as q(el)
    where (q.el->>'asset') like 'dbimg:%'
  loop
    if a !~ '^dbimg:[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$'
      or not public.museum_card_asset_target(new.target)
      or not exists(select 1 from public.museum_card_assets x where x.target=new.target and x.id=substr(a,7)::uuid)
      then raise exception 'invalid_asset'; end if;
  end loop;
  return new;
end $$;
revoke all on function public.museum_card_asset_guard() from public, anon, authenticated;
drop trigger if exists museum_card_asset_guard on public.museum_editorial;
create trigger museum_card_asset_guard before insert or update of target,draft,published
  on public.museum_editorial for each row execute function public.museum_card_asset_guard();

commit;
