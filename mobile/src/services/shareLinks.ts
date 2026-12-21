import { supabase } from '@/lib/supabase';
import type { ShareLink } from '@/types';

const WEB_URL = (process.env.EXPO_PUBLIC_WEB_URL ?? '').replace(/\/$/, '');

export function courierUrl(token: string) {
  return `${WEB_URL}/a/${token}`;
}

export async function getActiveLink(addressId: string): Promise<ShareLink | null> {
  const { data, error } = await supabase
    .from('share_links')
    .select('id, address_id, expires_at, revoked_at, created_at')
    .eq('address_id', addressId)
    .is('revoked_at', null)
    .gt('expires_at', new Date().toISOString())
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  return data as ShareLink | null;
}

/** Token asli hanya dikembalikan sekali. Tautan lama alamat ini otomatis dicabut. */
export async function createShareLink(addressId: string, hours = 24) {
  const { data, error } = await supabase.rpc('create_share_link', {
    p_address_id: addressId,
    p_hours: hours,
  });
  if (error) throw error;
  const res = data as { token: string; expires_at: string };
  return { url: courierUrl(res.token), expiresAt: res.expires_at };
}

export async function revokeShareLink(linkId: string) {
  const { error } = await supabase
    .from('share_links')
    .update({ revoked_at: new Date().toISOString() })
    .eq('id', linkId);
  if (error) throw error;
}

const BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

/** "22 Des, 18.00" dalam jam HP. */
export function formatExpiry(iso: string) {
  const d = new Date(iso);
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${d.getDate()} ${BULAN[d.getMonth()]}, ${hh}.${mm}`;
}

/** ID alamat milik akun ini yang punya tautan aktif (untuk status di daftar dan profil). */
export async function activeLinkAddressIds(): Promise<Set<string>> {
  const { data, error } = await supabase
    .from('share_links')
    .select('address_id')
    .is('revoked_at', null)
    .gt('expires_at', new Date().toISOString());
  if (error) throw error;
  return new Set((data ?? []).map((r: { address_id: string }) => r.address_id));
}
