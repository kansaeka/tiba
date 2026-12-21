import { createHash } from 'node:crypto';
import { connection } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { CourierView, type Shared } from './CourierView';

/** Periksa token di server. Mengembalikan null untuk token salah, dicabut, kedaluwarsa, atau alamat terhapus. */
async function getShared(token: string): Promise<Shared | null> {
  if (!/^[0-9a-f]{48}$/.test(token)) return null;

  const hash = createHash('sha256').update(token).digest('hex');
  const sb = supabaseAdmin();

  const { data: link } = await sb
    .from('share_links')
    .select('address_id, expires_at, revoked_at')
    .eq('token_hash', hash)
    .maybeSingle();

  if (!link || link.revoked_at || new Date(link.expires_at).getTime() <= Date.now()) return null;

  const { data: a } = await sb
    .from('addresses')
    .select('label, address_text, entrance_lat, entrance_lng, motor_access, car_access, access_note')
    .eq('id', link.address_id)
    .maybeSingle();

  if (!a || a.entrance_lat == null || a.entrance_lng == null) return null;

  const { data: lm } = await sb
    .from('landmarks')
    .select('storage_path, caption')
    .eq('address_id', link.address_id)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  let photoUrl: string | null = null;
  if (lm) {
    const { data: signed } = await sb.storage.from('landmarks').createSignedUrl(lm.storage_path, 300);
    photoUrl = signed?.signedUrl ?? null;
  }

  const expiresText = new Date(link.expires_at).toLocaleString('id-ID', {
    timeZone: 'Asia/Jakarta',
    day: 'numeric',
    month: 'long',
    hour: '2-digit',
    minute: '2-digit',
  });

  return {
    ...(a as Omit<Shared, 'photoUrl' | 'caption' | 'expiresText'>),
    photoUrl,
    caption: lm?.caption ?? null,
    expiresText,
  };
}

export default async function CourierPage(props: PageProps<'/a/[token]'>) {
  await connection(); // selalu dirender per permintaan: pencabutan langsung berlaku
  const { token } = await props.params;

  let data: Shared | null = null;
  try {
    data = await getShared(token);
  } catch {
    data = null;
  }

  if (!data) return <Inactive />;
  return <CourierView d={data} />;
}

function Inactive() {
  return (
    <div className="page">
      <header className="bar">
        <span className="brand">tiba.</span>
        <span className="bar-note">Petunjuk pintu masuk</span>
      </header>
      <main className="gone">
        <h1>Tautan ini sudah tidak aktif.</h1>
        <p className="lede">
          Penghuni sudah mencabutnya, masa berlakunya habis, atau alamatnya dihapus. Minta tautan baru kepada penerima paket.
        </p>
        <div className="gone-art" aria-hidden="true">
          <span className="gone-road" />
          <span className="gone-pin">P</span>
        </div>
      </main>
    </div>
  );
}
