-- Fatcamp patch 4: high five på pass
alter table public.cheers add column if not exists entry_id uuid;
