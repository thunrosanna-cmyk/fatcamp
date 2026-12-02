-- Fatcamp patch 2: matfoton. Kör i SQL Editor.
insert into storage.buckets (id, name, public)
values ('meal-photos', 'meal-photos', false)
on conflict (id) do nothing;

drop policy if exists "fatcamp photos read" on storage.objects;
create policy "fatcamp photos read" on storage.objects for select to authenticated
  using (bucket_id = 'meal-photos');
drop policy if exists "fatcamp photos upload" on storage.objects;
create policy "fatcamp photos upload" on storage.objects for insert to authenticated
  with check (bucket_id = 'meal-photos' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "fatcamp photos delete" on storage.objects;
create policy "fatcamp photos delete" on storage.objects for delete to authenticated
  using (bucket_id = 'meal-photos' and (storage.foldername(name))[1] = auth.uid()::text);
