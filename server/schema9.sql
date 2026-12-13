-- Private MP4 exhibits in the owner's daily museum. Run after schema8.sql.
begin;

alter table public.museum_items
  drop constraint if exists museum_items_kind_check,
  drop constraint if exists museum_items_video_private;
alter table public.museum_items
  add constraint museum_items_kind_check
    check (kind in ('photo','thought','message','object','idea','line','audio','place','note','video')),
  add constraint museum_items_video_private
    check (kind <> 'video' or (
      zone = 'day' and slot = 'wall' and host = owner and by = 'owner' and access = 'private'
      and mime = 'video/mp4'
      and file ~ ('^museum-video:' || owner::text || '/[0-9a-z]{16,48}[.]mp4$')
    ));

-- Normal data operations are restricted to the video owner's own rows,
-- including unfiltered admin deletes via an existing permissive policy.
drop policy if exists museum_video_items_owner_guard on public.museum_items;
create policy museum_video_items_owner_guard on public.museum_items as restrictive for all
  using (kind <> 'video' or (owner = auth.uid() and host = auth.uid()))
  with check (kind <> 'video' or (owner = auth.uid() and host = auth.uid()));

-- Existing admin log access remains the same for every non-video exhibit.
drop policy if exists museum_video_log_owner_guard on public.museum_log;
create policy museum_video_log_owner_guard on public.museum_log as restrictive for select
  using (coalesce(old->>'kind', '') <> 'video' or host = auth.uid());

-- Do not change the existing personal bucket or its access policies.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('museum-video','museum-video',false,6000000,array['video/mp4'])
on conflict (id) do update set public = false, file_size_limit = 6000000,
  allowed_mime_types = array['video/mp4'];

drop policy if exists museum_video_own_read on storage.objects;
create policy museum_video_own_read on storage.objects for select to authenticated
  using (bucket_id = 'museum-video'
    and name ~ ('^' || auth.uid()::text || '/[0-9a-z]{16,48}[.]mp4$'));
drop policy if exists museum_video_own_upload on storage.objects;
create policy museum_video_own_upload on storage.objects for insert to authenticated
  with check (bucket_id = 'museum-video'
    and name ~ ('^' || auth.uid()::text || '/[0-9a-z]{16,48}[.]mp4$'));
drop policy if exists museum_video_own_delete on storage.objects;
create policy museum_video_own_delete on storage.objects for delete to authenticated
  using (bucket_id = 'museum-video'
    and name ~ ('^' || auth.uid()::text || '/[0-9a-z]{16,48}[.]mp4$'));

-- Guard against an unrelated permissive storage policy exposing this bucket.
drop policy if exists museum_video_owner_guard on storage.objects;
create policy museum_video_owner_guard on storage.objects as restrictive for all
  using (bucket_id <> 'museum-video'
    or name ~ ('^' || auth.uid()::text || '/[0-9a-z]{16,48}[.]mp4$'))
  with check (bucket_id <> 'museum-video'
    or name ~ ('^' || auth.uid()::text || '/[0-9a-z]{16,48}[.]mp4$'));

commit;
