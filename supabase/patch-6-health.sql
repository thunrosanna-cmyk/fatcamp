-- Hälsa: genvägen skickar steg, aktiva kcal, distans (km), våningar och (med Apple Watch) träningsminuter, ståtimmar, sömn
create or replace function public.log_health(
  token text,
  steps numeric default null,
  move numeric default null,
  exercise numeric default null,
  stand numeric default null,
  sleep numeric default null,
  distance numeric default null,
  flights numeric default null,
  day date default (now() at time zone 'Europe/Stockholm')::date
) returns text language plpgsql security definer set search_path = public as $$
declare uid uuid; d jsonb := '{}'::jsonb; old jsonb;
begin
  select id into uid from public.profiles where steps_token = token;
  if uid is null then return 'fel nyckel'; end if;
  if steps is not null then
    delete from public.entries where user_id = uid and kind = 'steps' and date = day;
    insert into public.entries (user_id, kind, date, data, notified_at)
      values (uid, 'steps', day, jsonb_build_object('steps', greatest(round(steps)::int, 0)), now());
  end if;
  if move is not null then d := d || jsonb_build_object('move', greatest(round(move)::int, 0)); end if;
  if exercise is not null then d := d || jsonb_build_object('exercise', greatest(round(exercise)::int, 0)); end if;
  if stand is not null then d := d || jsonb_build_object('stand', greatest(round(stand)::int, 0)); end if;
  if sleep is not null then d := d || jsonb_build_object('sleep', round(greatest(sleep, 0) * 10) / 10); end if;
  if distance is not null then d := d || jsonb_build_object('distance', round(greatest(distance, 0) * 10) / 10); end if;
  if flights is not null then d := d || jsonb_build_object('flights', greatest(round(flights)::int, 0)); end if;
  if d <> '{}'::jsonb then
    select data into old from public.entries where user_id = uid and kind = 'health' and date = day limit 1;
    delete from public.entries where user_id = uid and kind = 'health' and date = day;
    insert into public.entries (user_id, kind, date, data, notified_at)
      values (uid, 'health', day, coalesce(old, '{}'::jsonb) || d, now());
  end if;
  return 'Snyggt! Hälsodatan är inne 💪🔥';
end $$;
grant execute on function public.log_health(text, numeric, numeric, numeric, numeric, numeric, numeric, numeric, date) to anon, authenticated;
