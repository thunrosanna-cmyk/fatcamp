-- Ansikten till spelfigurerna i Resan. Bara inloggade (ni två) kan läsa dem.
create table if not exists public.faces (key text primary key, img text not null);
alter table public.faces enable row level security;
drop policy if exists "read faces" on public.faces;
create policy "read faces" on public.faces for select to authenticated using (true);
grant select on public.faces to authenticated;
-- Bilderna läggs in separat (insert into public.faces (key, img) values ('förnamn', 'data:image/jpeg;base64,...')), inte i det publika repot.
