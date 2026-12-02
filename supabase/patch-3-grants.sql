-- Fatcamp patch 3: ge appen behörighet till tabellerna (nya Supabase-projekt delar inte ut det automatiskt)
grant usage on schema public to anon, authenticated, service_role;
grant select, insert, update, delete on public.entries to authenticated;
grant select, insert on public.cheers to authenticated;
grant select, insert, update, delete on public.push_subscriptions to authenticated;
grant insert, update, delete on public.profiles to authenticated;
grant select (id, name, data, updated_at) on public.profiles to authenticated;
grant all on all tables in schema public to service_role;
