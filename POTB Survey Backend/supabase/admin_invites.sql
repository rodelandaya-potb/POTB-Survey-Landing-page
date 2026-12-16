-- Run this ONCE in the Supabase SQL Editor.
-- Creates the private activity log for admin invitations/removals.
-- RLS is enabled with NO policies and all grants are revoked, so the admin app
-- (anon / authenticated keys) can neither read nor write it. Only the Edge Function
-- (service_role) writes to it, and you read it in the Table Editor / SQL Editor.

create table if not exists public.admin_audit_log (
  id            bigint generated always as identity primary key,
  created_at    timestamptz not null default now(),
  actor_id      uuid,
  actor_email   text,
  action        text not null,
  target_user_id uuid,
  target_email  text
);

alter table public.admin_audit_log enable row level security;
revoke all on public.admin_audit_log from anon, authenticated;
