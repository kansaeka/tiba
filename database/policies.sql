-- tiba. Row Level Security (jalankan kedua)
-- Buat bucket "landmarks" (Public = off) di dashboard Storage sebelum bagian storage.

alter table public.addresses   enable row level security;
alter table public.landmarks   enable row level security;
alter table public.share_links enable row level security;

create policy own_addresses on public.addresses
  for all to authenticated
  using (owner_id = auth.uid())
  with check (owner_id = auth.uid());

create policy own_landmarks on public.landmarks
  for all to authenticated
  using (exists (select 1 from public.addresses a
                 where a.id = address_id and a.owner_id = auth.uid()))
  with check (exists (select 1 from public.addresses a
                      where a.id = address_id and a.owner_id = auth.uid()));

create policy own_share_links on public.share_links
  for all to authenticated
  using (exists (select 1 from public.addresses a
                 where a.id = address_id and a.owner_id = auth.uid()))
  with check (exists (select 1 from public.addresses a
                      where a.id = address_id and a.owner_id = auth.uid()));

-- Storage: folder pertama path = uid pemilik
create policy landmarks_read on storage.objects
  for select to authenticated
  using (bucket_id = 'landmarks' and (storage.foldername(name))[1] = auth.uid()::text);

create policy landmarks_insert on storage.objects
  for insert to authenticated
  with check (bucket_id = 'landmarks' and (storage.foldername(name))[1] = auth.uid()::text);

create policy landmarks_delete on storage.objects
  for delete to authenticated
  using (bucket_id = 'landmarks' and (storage.foldername(name))[1] = auth.uid()::text);
