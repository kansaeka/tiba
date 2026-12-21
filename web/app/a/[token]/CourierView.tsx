import { CopyCoords } from './CopyCoords';
import { CourierMap } from './CourierMap';

export type CarAccess = 'enter' | 'stop_main_road' | 'none';

export type Shared = {
  label: string;
  address_text: string | null;
  entrance_lat: number;
  entrance_lng: number;
  motor_access: boolean;
  car_access: CarAccess;
  access_note: string | null;
  photoUrl: string | null;
  caption: string | null;
  expiresText: string;
};

const CAR: Record<CarAccess, { short: string; long: string; ok: boolean }> = {
  enter: { short: 'Mobil bisa masuk', long: 'Ada ruang untuk mobil sampai depan gerbang.', ok: true },
  stop_main_road: { short: 'Mobil berhenti di jalan utama', long: 'Gang terlalu sempit. Lanjutkan berjalan kaki.', ok: false },
  none: { short: 'Mobil tidak bisa mendekat', long: 'Gunakan motor atau berjalan kaki dari jalan terdekat.', ok: false },
};

export function CourierView({ d }: { d: Shared }) {
  const nav = `https://www.google.com/maps/dir/?api=1&destination=${d.entrance_lat},${d.entrance_lng}`;
  const car = CAR[d.car_access];

  return (
    <div className="page">
      <header className="bar">
        <span className="brand">tiba.</span>
        <span className="bar-note">Petunjuk pintu masuk</span>
      </header>

      <main className="courier">
        <section className="intro" aria-labelledby="judul">
          <h1 id="judul">{d.label}</h1>
          <p className="lede">
            {d.address_text ? `${d.address_text}. ` : ''}Titik di peta adalah gerbang yang ditandai sendiri oleh penghuni, bukan
            atap rumahnya.
          </p>
          <p className="valid">Berlaku hingga {d.expiresText} WIB</p>
        </section>

        <section className="where" aria-label="Peta gerbang">
          <CourierMap lat={d.entrance_lat} lng={d.entrance_lng} label={d.label}>
            <CopyCoords lat={d.entrance_lat} lng={d.entrance_lng} />
          </CourierMap>
        </section>

        <section className="turn" aria-labelledby="belokan">
          <h2 id="belokan">Belokan terakhir</h2>
          <p className="turn-text">{d.access_note || 'Penghuni belum menulis petunjuk. Ikuti titik gerbang di peta.'}</p>
        </section>

        <section className="access" aria-labelledby="akses">
          <h2 id="akses">Akses kendaraan</h2>
          <div className="access-grid">
            <div className={d.motor_access ? 'fact ok' : 'fact no'}>
              <p className="fact-title">{d.motor_access ? 'Motor bisa masuk' : 'Motor tidak bisa masuk'}</p>
              <p className="fact-body">
                {d.motor_access ? 'Motor bisa sampai tepat di depan gerbang.' : 'Parkir di jalan, lalu jalan kaki ke gerbang.'}
              </p>
            </div>
            <div className={car.ok ? 'fact ok' : 'fact no'}>
              <p className="fact-title">{car.short}</p>
              <p className="fact-body">{car.long}</p>
            </div>
          </div>
        </section>

        {d.photoUrl ? (
          <section className="mark" aria-labelledby="patokan">
            <h2 id="patokan">Patokan</h2>
            <figure>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={d.photoUrl} alt={d.caption ?? `Foto gerbang ${d.label}`} />
              {d.caption ? <figcaption>{d.caption}</figcaption> : null}
            </figure>
          </section>
        ) : null}

        <div className="dock">
          <a className="btn btn-main" href={nav} target="_blank" rel="noopener noreferrer">
            Navigasi ke gerbang
          </a>
        </div>
      </main>

      <footer className="foot">
        <span className="brand brand-foot">tiba.</span>
        <p>Dibagikan oleh penghuni. Tautan ini berhenti bekerja saat dicabut atau kedaluwarsa.</p>
      </footer>
    </div>
  );
}
