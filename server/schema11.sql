-- Private audio and track metadata in the owner's daily museum. Apply after schema8.
begin;

create table if not exists public.museum_day_tracks (
  owner uuid not null default auth.uid() references auth.users(id) on delete cascade,
  day date not null check (day between date '2026-12-13' and date '2027-12-31'),
  title text not null check (char_length(btrim(title)) between 1 and 150),
  artist text not null default '' check (char_length(artist) <= 150),
  audio_path text not null default '' check (
    audio_path = '' or audio_path ~ ('^' || owner::text || '/[0-9a-z]{16,48}[.](mp3|m4a|ogg)$')
  ),
  primary key (owner, day)
);
alter table public.museum_day_tracks enable row level security;
revoke all on public.museum_day_tracks from public, anon;
grant select, insert, update, delete on public.museum_day_tracks to authenticated;
drop policy if exists museum_day_track_owner_guard on public.museum_day_tracks;
create policy museum_day_track_owner_guard on public.museum_day_tracks as restrictive for all
  using (owner = auth.uid()) with check (owner = auth.uid());
drop policy if exists museum_day_track_own on public.museum_day_tracks;
create policy museum_day_track_own on public.museum_day_tracks for all to authenticated
  using (owner = auth.uid()) with check (owner = auth.uid());

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('museum-day-audio','museum-day-audio',false,6000000,array['audio/mpeg','audio/mp4','audio/ogg'])
on conflict (id) do update set public = false, file_size_limit = 6000000,
  allowed_mime_types = array['audio/mpeg','audio/mp4','audio/ogg'];

drop policy if exists museum_day_audio_owner_guard on storage.objects;
create policy museum_day_audio_owner_guard on storage.objects as restrictive for all
  using (bucket_id <> 'museum-day-audio' or
    name ~ ('^' || auth.uid()::text || '/[0-9a-z]{16,48}[.](mp3|m4a|ogg)$'))
  with check (bucket_id <> 'museum-day-audio' or
    name ~ ('^' || auth.uid()::text || '/[0-9a-z]{16,48}[.](mp3|m4a|ogg)$'));
drop policy if exists museum_day_audio_own_read on storage.objects;
create policy museum_day_audio_own_read on storage.objects for select to authenticated
  using (bucket_id = 'museum-day-audio' and
    name ~ ('^' || auth.uid()::text || '/[0-9a-z]{16,48}[.](mp3|m4a|ogg)$'));
drop policy if exists museum_day_audio_own_upload on storage.objects;
create policy museum_day_audio_own_upload on storage.objects for insert to authenticated
  with check (bucket_id = 'museum-day-audio' and
    name ~ ('^' || auth.uid()::text || '/[0-9a-z]{16,48}[.](mp3|m4a|ogg)$'));
drop policy if exists museum_day_audio_own_delete on storage.objects;
create policy museum_day_audio_own_delete on storage.objects for delete to authenticated
  using (bucket_id = 'museum-day-audio' and
    name ~ ('^' || auth.uid()::text || '/[0-9a-z]{16,48}[.](mp3|m4a|ogg)$'));

commit;
