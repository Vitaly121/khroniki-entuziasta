-- Owner-authored custom hall placement overlay. Run after schema10 (and after schema11 when installed).
begin;
create table if not exists public.museum_project_placement(
  object_id uuid primary key references public.space_objects(id) on delete cascade,
  hall_id uuid not null references public.spaces(id) on delete cascade,
  version int not null default 0,
  draft jsonb not null default '{}', published jsonb
);
create table if not exists public.museum_project_placement_history(
  object_id uuid not null references public.museum_project_placement(object_id) on delete cascade,
  version int not null, action text not null check (action in ('save','publish','restore')),
  draft jsonb not null, published jsonb, changed_at timestamptz not null default now(), changed_by uuid,
  primary key (object_id,version)
);
alter table public.museum_project_placement enable row level security;
alter table public.museum_project_placement_history enable row level security;
revoke all on public.museum_project_placement,public.museum_project_placement_history from public,anon,authenticated;

create or replace function public.museum_project_placement_state(p_hall uuid,p_object uuid)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare s public.museum_project_placement%rowtype;
begin
  if not coalesce((public.museum_editor_account()->>'editor')::boolean,false)
    then raise exception 'not_permitted'; end if;
  if not exists(select 1 from public.spaces a join public.space_objects o on o.space=a.id
    where a.id=p_hall and o.id=p_object and a.kind='hall' and a.status='approved') then raise exception 'invalid_target'; end if;
  select * into s from public.museum_project_placement where object_id=p_object and hall_id=p_hall;
  return jsonb_build_object('version',coalesce(s.version,0),'draft',s.draft,'published',s.published,
    'history',coalesce((select jsonb_agg(to_jsonb(h) order by h.version desc) from
    (select version,action,changed_at from public.museum_project_placement_history where object_id=p_object order by version desc limit 30) h),'[]'));
end $$;
revoke all on function public.museum_project_placement_state(uuid,uuid) from public,anon,authenticated;
grant execute on function public.museum_project_placement_state(uuid,uuid) to authenticated;

create or replace function public.museum_project_placement_write(p_hall uuid,p_object uuid,p_expected int,p_action text,p_pos jsonb default null,p_revision int default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare room jsonb; w numeric; d numeric; hh numeric; lim numeric; x numeric; z numeric; u numeric; y numeric; ang numeric; v int; j jsonb; revision_doc jsonb;
begin
  if not coalesce((public.museum_editor_account()->>'editor')::boolean,false)
    then raise exception 'not_permitted'; end if;
  -- Stable targets; lock the project hall and exact existing object while resolving sizes.
  select s.room into room from public.spaces s join public.space_objects o on o.space=s.id
   where o.id=p_object and s.id=p_hall and s.kind='hall' and s.status='approved' for share of s,o;
  if not found then raise exception 'invalid_target'; end if;
  if p_expected is null or p_expected<0 or p_action is null or p_action not in ('save','publish','restore')
    then raise exception 'invalid_position'; end if;
  if p_action='restore' then
    select h.draft into revision_doc from public.museum_project_placement_history h join public.museum_project_placement p
      using(object_id) where h.object_id=p_object and p.hall_id=p_hall and h.version=p_revision;
    if not found then raise exception 'missing_revision'; end if;
    p_pos:=revision_doc;
  end if;
  if p_pos is null or jsonb_typeof(p_pos)<>'object' or octet_length(p_pos::text)>260 then raise exception 'invalid_position'; end if;
  w:=case when room->>'shape'='gallery' then case room->>'size' when 's' then 10 when 'l' then 20 else 14 end
          else case room->>'size' when 's' then 6 when 'l' then 12 else 9 end end;
  d:=case when room->>'shape'='gallery' then case room->>'size' when 's' then 4 when 'l' then 6 else 5 end
          else case room->>'size' when 's' then 6 when 'l' then 9 else 7 end end;
  hh:=case room->>'h' when '3' then 3 when '4' then 4 else 3.5 end;
  if p_pos->>'kind'='legacy' then j:='{"kind":"legacy"}'::jsonb;
  elsif p_pos->>'kind'='ped' and jsonb_typeof(p_pos->'x')='number' and jsonb_typeof(p_pos->'z')='number'
    and jsonb_typeof(p_pos->'r')='number' then
    x:=round((p_pos->>'x')::numeric,2);z:=round((p_pos->>'z')::numeric,2);ang:=round((p_pos->>'r')::numeric);
    if abs(x)>w/2-.45 or abs(z)>d/2-.45 or abs(ang)>360 or (z>d/2-2.1 and abs(x)<1.35)
      then raise exception 'invalid_position'; end if;
    j:=jsonb_build_object('kind','ped','x',x,'z',z,'r',ang);
  elsif p_pos->>'kind'='wall' and p_pos->>'wall' in ('n','e','s','w')
    and jsonb_typeof(p_pos->'u')='number' and jsonb_typeof(p_pos->'y')='number' then
    u:=round((p_pos->>'u')::numeric,2);y:=round((p_pos->>'y')::numeric,2);
    lim:=case when p_pos->>'wall' in ('n','s') then w else d end;
    if abs(u)>lim/2-.45 or y<.6 or y>hh-.5 or (p_pos->>'wall'='s' and abs(u)<1)
      then raise exception 'invalid_position'; end if;
    j:=jsonb_build_object('kind','wall','wall',p_pos->>'wall','u',u,'y',y);
  else raise exception 'invalid_position';
  end if;
  insert into public.museum_project_placement(object_id,hall_id) values(p_object,p_hall)
    on conflict(object_id) do nothing;
  select version into v from public.museum_project_placement where object_id=p_object and hall_id=p_hall for update;
  if v is null or v<>p_expected then raise exception 'edit_conflict'; end if;
  update public.museum_project_placement set version=v+1,draft=j,published=case when p_action='publish'
    then case when j->>'kind'='legacy' then null else j end else published end
   where object_id=p_object and hall_id=p_hall;
  insert into public.museum_project_placement_history(object_id,version,action,draft,published,changed_by)
    select object_id,version,p_action,draft,published,auth.uid() from public.museum_project_placement
    where object_id=p_object and hall_id=p_hall;
  return public.museum_project_placement_state(p_hall,p_object);
end $$;
revoke execute on function public.museum_project_placement_write(uuid,uuid,int,text,jsonb,int) from public,anon,authenticated;
grant execute on function public.museum_project_placement_write(uuid,uuid,int,text,jsonb,int) to authenticated;

create or replace function public.museum_project_placement_read(p_halls uuid[]) returns jsonb
language sql stable security definer set search_path='' as $$
select coalesce(jsonb_object_agg(o.id,p.published),'{}')
from public.museum_project_placement p
join public.space_objects o on o.id=p.object_id and o.space=p.hall_id
join public.spaces s on s.id=p.hall_id
where cardinality(p_halls)<=200 and p.hall_id=any(p_halls) and s.kind='hall' and s.status='approved' and p.published is not null
$$;
revoke execute on function public.museum_project_placement_read(uuid[]) from public,anon,authenticated;
grant execute on function public.museum_project_placement_read(uuid[]) to anon,authenticated;

commit;
