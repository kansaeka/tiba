import { createClient } from '@supabase/supabase-js';

/**
 * Client dengan secret / service_role key. Melewati RLS, jadi HANYA dipakai di kode server
 * (page.tsx tanpa 'use client'). Jangan pernah beri awalan NEXT_PUBLIC_ pada key ini.
 */
export function supabaseAdmin() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error('SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY belum diisi.');
  }
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}
