-- Selene Prop: opt-in public trader profiles and private avatar storage.
-- Prepared migration. Apply only after Supabase database credentials are repaired.
create table if not exists public.selene_public_trader_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  handle text not null unique check (handle ~ '^[a-z0-9_]{3,24}$'),
  display_name text not null check (char_length(display_name) between 1 and 48),
  bio text check (bio is null or char_length(bio) <= 160),
  avatar_path text,
  is_public boolean not null default false,
  photo_public boolean not null default false,
  public_profile_consent_at timestamptz,
  photo_consent_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint public_photo_requires_profile check (photo_public = false or is_public = true),
  constraint public_consent_required check (is_public = false or public_profile_consent_at is not null),
  constraint photo_consent_required check (photo_public = false or photo_consent_at is not null)
);
create index if not exists selene_public_trader_profiles_public_idx
  on public.selene_public_trader_profiles (created_at desc)
  where is_public = true and photo_public = true;

alter table public.selene_public_trader_profiles enable row level security;
drop policy if exists "selene public trader profile read" on public.selene_public_trader_profiles;
create policy "selene public trader profile read"
  on public.selene_public_trader_profiles for select to anon, authenticated
  using ((is_public = true and photo_public = true) or user_id = (select auth.uid()));
drop policy if exists "selene trader profile owner insert" on public.selene_public_trader_profiles;
create policy "selene trader profile owner insert"
  on public.selene_public_trader_profiles for insert to authenticated
  with check (user_id = (select auth.uid()));
drop policy if exists "selene trader profile owner update" on public.selene_public_trader_profiles;
create policy "selene trader profile owner update"
  on public.selene_public_trader_profiles for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));
drop policy if exists "selene trader profile owner delete" on public.selene_public_trader_profiles;
create policy "selene trader profile owner delete"
  on public.selene_public_trader_profiles for delete to authenticated
  using (user_id = (select auth.uid()));

grant select on public.selene_public_trader_profiles to anon, authenticated;
grant insert, update, delete on public.selene_public_trader_profiles to authenticated;
grant all on public.selene_public_trader_profiles to service_role;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('selene-private-avatars', 'selene-private-avatars', false, 4194304, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = false, file_size_limit = 4194304, allowed_mime_types = array['image/jpeg','image/png','image/webp'];

drop policy if exists "selene avatar owner upload" on storage.objects;
create policy "selene avatar owner upload" on storage.objects for insert to authenticated
with check (bucket_id = 'selene-private-avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
drop policy if exists "selene avatar owner update" on storage.objects;
create policy "selene avatar owner update" on storage.objects for update to authenticated
using (bucket_id = 'selene-private-avatars' and (storage.foldername(name))[1] = (select auth.uid())::text)
with check (bucket_id = 'selene-private-avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
drop policy if exists "selene avatar owner delete" on storage.objects;
create policy "selene avatar owner delete" on storage.objects for delete to authenticated
using (bucket_id = 'selene-private-avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
