-- Meet My Agent: buyer waitlist + agent style cards
-- Run once in Supabase: SQL Editor > New query > paste > Run.
-- This does not touch the existing `waitlist` table (founding agent signups).

-- 1. Buyer waitlist (buyers and sellers outside the launch area)
create table if not exists public.buyer_waitlist (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  email text not null check (char_length(email) between 5 and 254),
  first_name text check (char_length(first_name) <= 60),
  state text not null check (char_length(state) between 2 and 40),
  city text check (char_length(city) <= 80),
  intent text check (char_length(intent) <= 80),
  consent boolean not null default false check (consent = true),
  source text default 'quiz' check (char_length(source) <= 40)
);
create unique index if not exists buyer_waitlist_email_state_city_idx
  on public.buyer_waitlist (lower(email), state, coalesce(lower(city), ''));

alter table public.buyer_waitlist enable row level security;
drop policy if exists "anyone can join the waitlist" on public.buyer_waitlist;
create policy "anyone can join the waitlist" on public.buyer_waitlist
  for insert to anon, authenticated with check (true);
-- No select policy: only you (dashboard / service role) can read emails.

-- Count only, no emails: used to tell agents "N buyers are waiting near you"
create or replace function public.buyer_waitlist_count(p_state text, p_city text default null)
returns integer
language sql
security definer
set search_path = public
stable
as $$
  select count(*)::int from public.buyer_waitlist
  where state = p_state
    and (p_city is null or p_city = '' or lower(city) = lower(p_city));
$$;
revoke all on function public.buyer_waitlist_count(text, text) from public;
grant execute on function public.buyer_waitlist_count(text, text) to anon, authenticated;

-- Demand report for you (run in SQL Editor): where buyers are waiting
create or replace view public.buyer_waitlist_demand with (security_invoker = true) as
  select state, coalesce(nullif(city, ''), '(any city)') as city, count(*) as buyers_waiting,
         max(created_at) as latest_signup
  from public.buyer_waitlist group by 1, 2 order by buyers_waiting desc;
revoke all on public.buyer_waitlist_demand from anon, authenticated;

-- 2. Agent style profiles (the shareable style card)
create table if not exists public.agent_style_profiles (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  slug text not null unique check (slug ~ '^[a-z0-9-]{3,80}$'),
  first_name text not null check (char_length(first_name) between 1 and 60),
  city text not null check (char_length(city) between 1 and 80),
  state text not null check (char_length(state) between 2 and 40),
  brokerage text check (char_length(brokerage) <= 100),
  email text check (char_length(email) <= 254), -- private, never shown
  archetype text not null check (char_length(archetype) <= 40),
  answers jsonb not null default '{}'::jsonb
);

alter table public.agent_style_profiles enable row level security;
drop policy if exists "anyone can create a style card" on public.agent_style_profiles;
create policy "anyone can create a style card" on public.agent_style_profiles
  for insert to anon, authenticated with check (true);
drop policy if exists "style cards are public" on public.agent_style_profiles;
create policy "style cards are public" on public.agent_style_profiles
  for select to anon, authenticated using (true);

-- Keep the email column private: the public can read every column except email.
revoke select on public.agent_style_profiles from anon, authenticated;
grant select (id, created_at, slug, first_name, city, state, brokerage, archetype, answers)
  on public.agent_style_profiles to anon, authenticated;
grant insert on public.agent_style_profiles to anon, authenticated;
grant insert on public.buyer_waitlist to anon, authenticated;
