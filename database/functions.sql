-- tiba. Pembuatan tautan kurir (jalankan ketiga)
create or replace function public.create_share_link(p_address_id uuid, p_hours int default 24)
returns json
language plpgsql
security invoker            -- RLS tetap berlaku: hanya pemilik yang lolos
set search_path = ''
as $$
declare
  v_token   text := encode(extensions.gen_random_bytes(24), 'hex');   -- 48 karakter hex
  v_expires timestamptz := now() + make_interval(hours => least(greatest(p_hours, 1), 72));
begin
  if not exists (select 1 from public.addresses
                 where id = p_address_id and entrance_lat is not null) then
    raise exception 'Gerbang belum ditentukan atau alamat bukan milik akun ini';
  end if;

  update public.share_links set revoked_at = now()          -- satu tautan aktif per alamat
   where address_id = p_address_id and revoked_at is null;

  insert into public.share_links (address_id, token_hash, expires_at)
  values (p_address_id, encode(extensions.digest(v_token, 'sha256'), 'hex'), v_expires);

  return json_build_object('token', v_token, 'expires_at', v_expires);
end $$;

revoke execute on function public.create_share_link(uuid, int) from public, anon;
grant  execute on function public.create_share_link(uuid, int) to authenticated;
