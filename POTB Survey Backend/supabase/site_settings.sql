-- Run this ONCE in the Supabase SQL Editor (after schema.sql).
-- Adds editable landing page appearance: background images and plane colors.

-- 1) Settings table (always exactly one row, id = 1)
create table if not exists public.site_settings (
  id int primary key default 1 check (id = 1),
  hero_image_url text,
  banner_image_url text,
  logo_plane_color text not null default '#FCAE47' check (logo_plane_color ~ '^#[0-9a-fA-F]{6}$'),
  hero_flight_color text not null default '#28CFE5' check (hero_flight_color ~ '^#[0-9a-fA-F]{6}$'),
  banner_flight_color text not null default '#28CFE5' check (banner_flight_color ~ '^#[0-9a-fA-F]{6}$'),
  updated_at timestamptz not null default now()
);

insert into public.site_settings (id) values (1) on conflict (id) do nothing;

alter table public.site_settings enable row level security;

-- Everyone (including visitors) can read; only admins can change.
drop policy if exists "anyone can read site settings" on public.site_settings;
create policy "anyone can read site settings"
  on public.site_settings for select to anon, authenticated using (true);

drop policy if exists "admins can insert site settings" on public.site_settings;
create policy "admins can insert site settings"
  on public.site_settings for insert to authenticated with check (public.is_admin());

drop policy if exists "admins can update site settings" on public.site_settings;
create policy "admins can update site settings"
  on public.site_settings for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

revoke all on public.site_settings from anon, authenticated;
grant select on public.site_settings to anon, authenticated;
grant insert, update on public.site_settings to authenticated;

-- 2) Storage bucket for the images (public read, max 5 MB, images only)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('site-images', 'site-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = true, file_size_limit = 5242880, allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

drop policy if exists "anyone can view site images" on storage.objects;
create policy "anyone can view site images"
  on storage.objects for select to anon, authenticated using (bucket_id = 'site-images');

drop policy if exists "admins can upload site images" on storage.objects;
create policy "admins can upload site images"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'site-images' and public.is_admin());

drop policy if exists "admins can update site images" on storage.objects;
create policy "admins can update site images"
  on storage.objects for update to authenticated
  using (bucket_id = 'site-images' and public.is_admin());

drop policy if exists "admins can delete site images" on storage.objects;
create policy "admins can delete site images"
  on storage.objects for delete to authenticated
  using (bucket_id = 'site-images' and public.is_admin());
