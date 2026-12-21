import { createHash } from 'node:crypto';
import { connection } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseAdmin';

type CarAccess = 'enter' | 'stop_main_road' | 'none';

type Shared = {
  label: string;
  address_text: string | null;
  entrance_lat: number;
  entrance_lng: number;
  motor_access: boolean;
  car_access: CarAccess;
  access_note: string | null;
  photoUrl: string | null;
  caption: string | null;
};

const CAR_TEXT: Record<CarAccess, string> = {
  enter: 'Mobil bisa masuk.',
  stop_main_road: 'Mobil berhenti di jalan utama.',
  none: 'Mobil tidak bisa mendekat.',
};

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

  return { ...(a as Omit<Shared, 'photoUrl' | 'caption'>), photoUrl, caption: lm?.caption ?? null };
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

  if (!data) {
    return (
      <main className="wrap">
        <div className="top">
          <span className="brand">tiba.</span>
          <span className="tag">WEB KURIR</span>
        </div>
        <div className="inactive">
          <h1>Tautan tidak aktif</h1>
          <p>Minta tautan baru kepada pengirim.</p>
        </div>
      </main>
    );
  }

  const { entrance_lat: lat, entrance_lng: lng } = data;
  const navUrl = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
  const embedUrl = `https://maps.google.com/maps?q=${lat},${lng}&z=18&output=embed`;

  return (
    <main className="wrap">
      <div className="top">
        <span className="brand">tiba.</span>
        <span className="tag">WEB KURIR</span>
      </div>

      <h1>{data.label}</h1>
      <p className="meta">
        {data.address_text ? `${data.address_text} • ` : ''}
        {data.motor_access ? 'Akses motor' : 'Motor tidak bisa masuk'}
      </p>

      <div className="map">
        <iframe src={embedUrl} title="Lokasi gerbang" loading="lazy" referrerPolicy="no-referrer" />
      </div>
      <div className="legend">
        <b>Titik peta</b> = gerbang yang ditandai penghuni
      </div>

      {data.access_note ? <div className="note">{data.access_note}</div> : null}
      <p className="access">{CAR_TEXT[data.car_access]}</p>

      {data.photoUrl ? (
        <>
          <div className="label">PATOKAN</div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="photo" src={data.photoUrl} alt={data.caption ?? 'Foto gerbang'} />
          {data.caption ? <p className="caption">{data.caption}</p> : null}
        </>
      ) : null}

      <div className="spacer" />
      <a className="btn" href={navUrl} target="_blank" rel="noopener noreferrer">
        Navigasi ke gerbang
      </a>
      <p className="foot">Informasi ini dibagikan oleh penghuni dan berlaku sampai tautan dicabut.</p>
    </main>
  );
}
