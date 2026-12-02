-- Fatcamp: kör hela filen i Supabase > SQL Editor > New query > Run

create table if not exists public.profiles (
  id uuid primary key references auth.users on delete cascade,
  name text not null default '',
  data jsonb not null default '{}',
  steps_token text not null default replace(gen_random_uuid()::text, '-', ''),
  updated_at timestamptz not null default now()
);

create table if not exists public.entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  kind text not null,
  date date not null,
  data jsonb not null default '{}',
  created_at timestamptz not null default now()
);
create index if not exists entries_user_date on public.entries (user_id, date);

create table if not exists public.cheers (
  id uuid primary key default gen_random_uuid(),
  from_user uuid not null default auth.uid() references auth.users on delete cascade,
  to_user uuid not null references auth.users on delete cascade,
  emoji text not null default '💖',
  message text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.push_subscriptions (
  endpoint text primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  subscription jsonb not null,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.entries enable row level security;
alter table public.cheers enable row level security;
alter table public.push_subscriptions enable row level security;

-- Inloggade kan se allt (ni är två och ska heja på varandra), men bara ändra sitt eget.
drop policy if exists "read profiles" on public.profiles;
create policy "read profiles" on public.profiles for select to authenticated using (true);
drop policy if exists "own profile" on public.profiles;
create policy "own profile" on public.profiles for all to authenticated using (id = auth.uid()) with check (id = auth.uid());

drop policy if exists "read entries" on public.entries;
create policy "read entries" on public.entries for select to authenticated using (true);
drop policy if exists "own entries" on public.entries;
create policy "own entries" on public.entries for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "read cheers" on public.cheers;
create policy "read cheers" on public.cheers for select to authenticated using (true);
drop policy if exists "send cheers" on public.cheers;
create policy "send cheers" on public.cheers for insert to authenticated with check (from_user = auth.uid());

drop policy if exists "own push" on public.push_subscriptions;
create policy "own push" on public.push_subscriptions for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Hemlig steg-nyckel visas bara för ägaren
revoke select on public.profiles from authenticated, anon;
grant select (id, name, data, updated_at) on public.profiles to authenticated;
create or replace function public.my_steps_token() returns text
language sql security definer set search_path = public as
$$ select steps_token from public.profiles where id = auth.uid() $$;

-- iPhone-genvägen anropar denna med sin hemliga nyckel och dagens steg
create or replace function public.log_steps(token text, steps numeric, day date default (now() at time zone 'Europe/Stockholm')::date)
returns text language plpgsql security definer set search_path = public as $$
declare uid uuid;
begin
  select id into uid from public.profiles where steps_token = token;
  if uid is null then return 'fel nyckel'; end if;
  delete from public.entries where user_id = uid and kind = 'steps' and date = day;
  insert into public.entries (user_id, kind, date, data) values (uid, 'steps', day, jsonb_build_object('steps', greatest(round(steps)::int, 0)));
  return 'Snyggt! ' || round(steps)::int || ' steg sparade 🎉';
end $$;
grant execute on function public.log_steps(text, numeric, date) to anon, authenticated;
grant execute on function public.my_steps_token() to authenticated;

-- Live-uppdateringar så ni ser varandras pepp direkt
alter table public.cheers add column if not exists pushed_at timestamptz;
alter table public.cheers add column if not exists entry_id uuid;
alter table public.entries add column if not exists notified_at timestamptz;
create table if not exists public.push_log (
  user_id uuid not null references auth.users on delete cascade,
  key text not null,
  sent_at timestamptz not null default now(),
  primary key (user_id, key)
);
alter table public.push_log enable row level security;

grant usage on schema public to anon, authenticated, service_role;
grant select, insert, update, delete on public.entries to authenticated;
grant select, insert on public.cheers to authenticated;
grant select, insert, update, delete on public.push_subscriptions to authenticated;
grant insert, update, delete on public.profiles to authenticated;
grant select (id, name, data, updated_at) on public.profiles to authenticated;
grant all on all tables in schema public to service_role;

alter publication supabase_realtime add table public.entries, public.cheers, public.profiles;
