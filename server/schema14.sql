-- «Хроники энтузиаста»: роль «Редактор музея» на все залы проекта. Выполнять после schema10.sql (роль) и schema12–13.
-- Что получает редактор: тексты и подписи предметов книги и их места в 3D (obj_edits), оформление залов книги (hall_styles)
-- и картинки оформления (бакет «spaces», папки book/ и halls/), тексты и предметы опубликованных залов автора (spaces с kind='hall').
-- Чего НЕ получает: управление пользователями и ролями, чужие личные комнаты и Галерею года, посетительские пространства,
-- модерацию, ключи «Агента дня», настройки базы. Повторный запуск безопасен; прежние права владельца не меняются.
begin;

create or replace function public.is_museum_editor() returns boolean
language sql stable security definer set search_path = '' as $$
  select auth.uid() is not null and (public.is_admin() or exists(select 1 from public.museum_editors e where e.id = auth.uid()))
$$;
revoke all on function public.is_museum_editor() from public, anon, authenticated;
grant execute on function public.is_museum_editor() to authenticated;

-- предметы книги: тексты, подписи, фото и места в 3D
drop policy if exists oedit_editor_insert on public.obj_edits;
drop policy if exists oedit_editor_update on public.obj_edits;
drop policy if exists oedit_editor_delete on public.obj_edits;
create policy oedit_editor_insert on public.obj_edits for insert to authenticated with check (public.is_museum_editor());
create policy oedit_editor_update on public.obj_edits for update to authenticated using (public.is_museum_editor()) with check (public.is_museum_editor());
create policy oedit_editor_delete on public.obj_edits for delete to authenticated using (public.is_museum_editor());

-- оформление залов книги
drop policy if exists hstyle_editor_insert on public.hall_styles;
drop policy if exists hstyle_editor_update on public.hall_styles;
drop policy if exists hstyle_editor_delete on public.hall_styles;
create policy hstyle_editor_insert on public.hall_styles for insert to authenticated with check (public.is_museum_editor());
create policy hstyle_editor_update on public.hall_styles for update to authenticated using (public.is_museum_editor()) with check (public.is_museum_editor());
create policy hstyle_editor_delete on public.hall_styles for delete to authenticated using (public.is_museum_editor());

-- картинки предметов книги и оформления залов (только папки проекта, не папки пользователей)
drop policy if exists spaces_files_editor_insert on storage.objects;
drop policy if exists spaces_files_editor_update on storage.objects;
drop policy if exists spaces_files_editor_delete on storage.objects;
create policy spaces_files_editor_insert on storage.objects for insert to authenticated with check (
  bucket_id = 'spaces' and (storage.foldername(name))[1] in ('book','halls') and public.is_museum_editor());
create policy spaces_files_editor_update on storage.objects for update to authenticated using (
  bucket_id = 'spaces' and (storage.foldername(name))[1] in ('book','halls') and public.is_museum_editor());
create policy spaces_files_editor_delete on storage.objects for delete to authenticated using (
  bucket_id = 'spaces' and (storage.foldername(name))[1] in ('book','halls') and public.is_museum_editor());

-- залы автора: тексты зала и его предметы; посетительские пространства не затрагиваются
drop policy if exists spaces_editor_update on public.spaces;
create policy spaces_editor_update on public.spaces for update to authenticated
  using (kind = 'hall' and public.is_museum_editor()) with check (kind = 'hall' and public.is_museum_editor());
drop policy if exists sobj_editor_insert on public.space_objects;
drop policy if exists sobj_editor_update on public.space_objects;
drop policy if exists sobj_editor_delete on public.space_objects;
create policy sobj_editor_insert on public.space_objects for insert to authenticated
  with check (public.is_museum_editor() and exists(select 1 from public.spaces s where s.id = space and s.kind = 'hall'));
create policy sobj_editor_update on public.space_objects for update to authenticated
  using (public.is_museum_editor() and exists(select 1 from public.spaces s where s.id = space and s.kind = 'hall'))
  with check (public.is_museum_editor() and exists(select 1 from public.spaces s where s.id = space and s.kind = 'hall'));
create policy sobj_editor_delete on public.space_objects for delete to authenticated
  using (public.is_museum_editor() and exists(select 1 from public.spaces s where s.id = space and s.kind = 'hall'));

-- стражи: редактор правит одобренный зал автора как владелец (зал не уходит на проверку); создавать и удалять залы, менять вид строки — по-прежнему только владелец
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
  if not adm and old.kind = 'hall' and public.is_museum_editor() then adm := true; end if;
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
revoke execute on function public.spaces_guard() from public, anon, authenticated;

create or replace function public.space_objects_guard() returns trigger language plpgsql security definer set search_path=public as $$
declare adm boolean := public.is_admin();
begin
  if tg_op = 'INSERT' then
    new.owner := auth.uid();
    if (select count(*) from public.space_objects where space = new.space) >= 24 then raise exception 'limit: 24 objects per space'; end if;
  else
    new.id := old.id; new.owner := old.owner; new.space := old.space;
  end if;
  new.updated_at := now();
  if not adm and public.is_museum_editor() and exists(select 1 from public.spaces s where s.id = new.space and s.kind = 'hall') then adm := true; end if;
  if not adm then
    if new.img <> '' and new.img not like (auth.uid()::text || '/%') then raise exception 'not_permitted: image path'; end if;
    update public.spaces set status = 'pending', updated_at = now() where id = new.space and status = 'approved';
  end if;
  return new;
end $$;
revoke execute on function public.space_objects_guard() from public, anon, authenticated;

commit;
