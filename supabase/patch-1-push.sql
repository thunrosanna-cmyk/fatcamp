-- Fatcamp patch 1: push-påminnelser och bättre steg-synk. Kör i SQL Editor.
alter table public.cheers add column if not exists pushed_at timestamptz;
alter table public.entries add column if not exists notified_at timestamptz;

create table if not exists public.push_log (
  user_id uuid not null references auth.users on delete cascade,
  key text not null,
  sent_at timestamptz not null default now(),
  primary key (user_id, key)
);
alter table public.push_log enable row level security; -- bara servern (service role) använder den

drop function if exists public.log_steps(text, int, date);
create or replace function public.log_steps(token text, steps numeric, day date default (now() at time zone 'Europe/Stockholm')::date)
returns text language plpgsql security definer set search_path = public as $$
declare uid uuid;
begin
  select id into uid from public.profiles where steps_token = token;
  if uid is null then return 'fel nyckel'; end if;
  delete from public.entries where user_id = uid and kind = 'steps' and date = day;
  insert into public.entries (user_id, kind, date, data, notified_at) values (uid, 'steps', day, jsonb_build_object('steps', greatest(round(steps)::int, 0)), now());
  return 'Snyggt! ' || round(steps)::int || ' steg sparade 🎉';
end $$;
grant execute on function public.log_steps(text, numeric, date) to anon, authenticated;
