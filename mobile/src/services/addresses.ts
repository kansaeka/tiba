import { requireUserId } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import type { Address, CarAccess, EntranceSource } from '@/types';

export async function listAddresses(): Promise<Address[]> {
  const { data, error } = await supabase
    .from('addresses')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as Address[];
}

export async function getAddress(id: string): Promise<Address | null> {
  const { data, error } = await supabase.from('addresses').select('*').eq('id', id).maybeSingle();
  if (error) throw error;
  return data as Address | null;
}

/** Langkah 1/3. Upsert dengan ID dari HP: simpan ulang tidak membuat alamat ganda. */
export async function saveAddressPoints(input: {
  id: string;
  label: string;
  address_text: string | null;
  building_lat: number;
  building_lng: number;
  entrance_lat: number;
  entrance_lng: number;
  entrance_source: EntranceSource;
  gps_accuracy_m: number | null;
}) {
  const { error } = await supabase
    .from('addresses')
    .upsert({ ...input, updated_at: new Date().toISOString() }, { onConflict: 'id' });
  if (error) throw error;
}

/** Langkah 3/3. */
export async function saveAccess(
  id: string,
  input: { motor_access: boolean; car_access: CarAccess; access_note: string },
) {
  const { error } = await supabase
    .from('addresses')
    .update({ ...input, updated_at: new Date().toISOString() })
    .eq('id', id);
  if (error) throw error;
}

/** Hapus file foto di Storage dulu (cascade DB tidak menyentuh Storage), lalu baris alamat. */
export async function deleteAddress(id: string) {
  const uid = await requireUserId();
  const folder = `${uid}/${id}`;
  const { data: files } = await supabase.storage.from('landmarks').list(folder);
  if (files && files.length > 0) {
    await supabase.storage.from('landmarks').remove(files.map((f) => `${folder}/${f.name}`));
  }
  const { error } = await supabase.from('addresses').delete().eq('id', id);
  if (error) throw error;
}
