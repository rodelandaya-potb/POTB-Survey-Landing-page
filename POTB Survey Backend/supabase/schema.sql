-- POTB Survey: database schema + Row Level Security
-- Patakbuhin sa Supabase > SQL Editor (isang beses lang).

-- 1) Mga sagot ng survey
create table if not exists public.survey_responses (
  id         uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  answers    jsonb not null
);

-- 2) Listahan ng mga admin (mga user id lang na pinapayagang bumasa)
create table if not exists public.admins (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

-- 3) Helper: admin ba ang kasalukuyang naka-login?
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- 4) RLS
alter table public.survey_responses enable row level security;
alter table public.admins           enable row level security;

-- Kahit sino (kahit hindi naka-login) ay puwedeng MAG-SUBMIT ng survey.
drop policy if exists "anyone can submit a response" on public.survey_responses;
create policy "anyone can submit a response"
  on public.survey_responses
  for insert
  to anon, authenticated
  with check (
    jsonb_typeof(answers) = 'object'
    and pg_column_size(answers) < 50000
  );

-- Admin lang ang puwedeng BUMASA ng mga sagot.
drop policy if exists "admins can read responses" on public.survey_responses;
create policy "admins can read responses"
  on public.survey_responses
  for select
  to authenticated
  using (public.is_admin());

-- Makikita ng user ang sarili niyang admin row (ginagamit ng admin app sa pag-check).
drop policy if exists "users can see own admin row" on public.admins;
create policy "users can see own admin row"
  on public.admins
  for select
  to authenticated
  using (user_id = auth.uid());

-- 5) Grants
revoke all on public.survey_responses from anon, authenticated;
revoke all on public.admins           from anon, authenticated;
grant insert on public.survey_responses to anon, authenticated;
grant select on public.survey_responses to authenticated;
grant select on public.admins           to authenticated;

-- 6) Magdagdag ng admin (palitan ang email; dapat may account na siya sa Authentication > Users):
-- insert into public.admins (user_id)
-- select id from auth.users where email = 'admin@example.com';
