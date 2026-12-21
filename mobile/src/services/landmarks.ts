import { decode } from 'base64-arraybuffer';
import * as Crypto from 'expo-crypto';
import { requireUserId } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import type { Landmark } from '@/types';

export type LandmarkView = Landmark & { url: string | null };

/** Foto patokan alamat + signed URL 10 menit (bucket privat). */
export async function getLandmarks(addressId: string): Promise<LandmarkView[]> {
  const { data, error } = await supabase
    .from('landmarks')
    .select('*')
    .eq('address_id', addressId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  const rows = (data ?? []) as Landmark[];
  return Promise.all(
    rows.map(async (row) => {
      const { data: signed } = await supabase.storage
        .from('landmarks')
        .createSignedUrl(row.storage_path, 600);
      return { ...row, url: signed?.signedUrl ?? null };
    }),
  );
}

/** MVP: satu foto per alamat. Foto lama dihapus setelah foto baru tersimpan. */
export async function uploadLandmark(addressId: string, base64: string, caption: string | null) {
  const uid = await requireUserId();
  const path = `${uid}/${addressId}/${Crypto.randomUUID()}.jpg`;

  const { error: upErr } = await supabase.storage
    .from('landmarks')
    .upload(path, decode(base64), { contentType: 'image/jpeg', upsert: false });
  if (upErr) throw upErr;

  const old = await supabase.from('landmarks').select('id, storage_path').eq('address_id', addressId);

  const { error: insErr } = await supabase
    .from('landmarks')
    .insert({ address_id: addressId, storage_path: path, caption });
  if (insErr) {
    await supabase.storage.from('landmarks').remove([path]);
    throw insErr;
  }

  const oldRows = (old.data ?? []) as Pick<Landmark, 'id' | 'storage_path'>[];
  if (oldRows.length > 0) {
    await supabase.storage.from('landmarks').remove(oldRows.map((r) => r.storage_path));
    await supabase.from('landmarks').delete().in('id', oldRows.map((r) => r.id));
  }
}

export async function updateCaption(landmarkId: string, caption: string | null) {
  const { error } = await supabase.from('landmarks').update({ caption }).eq('id', landmarkId);
  if (error) throw error;
}
