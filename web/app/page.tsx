export default function Home() {
  return (
    <div className="page">
      <header className="bar">
        <span className="brand">tiba.</span>
        <span className="bar-note">Pemetaan alamat untuk kurir</span>
      </header>

      <main>
        <section className="home-hero">
          <div>
            <h1 className="rise">Kurir ke gerbang, bukan ke atap.</h1>
            <p className="lede rise rise-2" style={{ marginTop: 22 }}>
              Pin peta biasa jatuh di tengah bangunan. Dengan tiba., penghuni menandai pintu masuk yang benar, menulis
              belokan terakhir, dan membagikannya lewat satu tautan yang bisa dicabut.
            </p>
          </div>
          <div className="home-art rise rise-3">
            <Sketch />
          </div>
        </section>

        <div className="home-split">
          <section className="dark rise rise-4">
            <h2>Untuk kurir</h2>
            <p>
              Buka tautan dari penerima paket di browser mana pun, tanpa akun. Lihat gerbang di peta, baca belokan
              terakhir, cek apakah motor bisa masuk, lalu tekan navigasi.
            </p>
          </section>
          <section>
            <h2>Untuk penghuni</h2>
            <p>
              Aplikasi Android tiba. menyimpan titik bangunan dan gerbang secara terpisah, satu foto patokan, dan tautan
              24 jam yang hanya kamu yang bisa membuat atau mencabutnya.
            </p>
          </section>
        </div>
      </main>

      <footer className="foot">
        <span className="brand brand-foot">tiba.</span>
        <p>Responsi PGPBL 2026, Sarjana Terapan Sistem Informasi Geografis, Sekolah Vokasi UGM.</p>
      </footer>
    </div>
  );
}

/** Gambar gagasan: jalan utama, gang, bangunan B, gerbang P, dan belokan terakhir. */
function Sketch() {
  return (
    <svg viewBox="0 0 520 360" role="img" aria-label="Bangunan B di tengah blok dan gerbang P di gang samping, dihubungkan jalur belokan terakhir">
      <g fill="rgba(255,255,255,0.08)">
        <rect x="16" y="20" width="140" height="120" rx="14" />
        <rect x="176" y="20" width="168" height="120" rx="14" />
        <rect x="364" y="20" width="140" height="120" rx="14" />
        <rect x="16" y="230" width="210" height="112" rx="14" />
        <rect x="296" y="230" width="208" height="112" rx="14" />
      </g>
      <rect x="0" y="160" width="520" height="40" fill="rgba(255,255,255,0.16)" />
      <rect x="240" y="160" width="40" height="200" fill="rgba(255,255,255,0.16)" />
      <path d="M40 180 H260 V292" fill="none" stroke="#F2B9A9" strokeWidth="5" strokeDasharray="12 12" strokeLinecap="round" />
      <g>
        <rect x="240" y="58" width="44" height="44" rx="10" fill="#123F33" stroke="#fff" strokeWidth="4" />
        <text x="262" y="88" textAnchor="middle" fontSize="22" fontWeight="800" fill="#fff" fontFamily="inherit">B</text>
      </g>
      <g>
        <circle cx="260" cy="300" r="26" fill="#B5452B" stroke="#fff" strokeWidth="4" />
        <text x="260" y="308" textAnchor="middle" fontSize="22" fontWeight="800" fill="#fff" fontFamily="inherit">P</text>
      </g>
    </svg>
  );
}
