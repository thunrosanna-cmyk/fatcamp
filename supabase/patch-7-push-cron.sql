-- Push-påminnelser direkt från Supabase (ingen GitHub-nyckel behövs).
-- pg_cron anropar Edge Function "food-photo" var 5:e minut med en hemlig cron-nyckel.
create extension if not exists pg_cron;
create extension if not exists pg_net;
insert into public.app_secrets (key, value) values ('cron_secret', gen_random_uuid()::text) on conflict (key) do nothing;
select cron.unschedule(jobid) from cron.job where jobname = 'fatcamp-push';
select cron.schedule('fatcamp-push', '*/5 * * * *', $$
  select net.http_post(
    url := 'https://eikqadkxhkyzkugduowh.supabase.co/functions/v1/food-photo',
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-cron-secret', (select value from public.app_secrets where key = 'cron_secret')),
    body := '{"action":"reminders"}'::jsonb
  );
$$);
