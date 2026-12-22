<h1>tiba.</h1>

<p><b>Pemetaan Titik Gerbang dan Akses Pengiriman Paket</b><br>
Responsi Pemrograman Geospasial Perangkat Bergerak Lanjut (PGPBL) 2026 · Sarjana Terapan Sistem Informasi Geografis, Sekolah Vokasi UGM<br>
Khansa Eka Maulana</p>

<p>
<img src="docs/screenshots/peta-3d.png" width="200" alt="Peta alamat 3D">
<img src="docs/screenshots/tandai-gerbang.png" width="200" alt="Tandai gerbang">
<img src="docs/screenshots/web-kurir.png" width="200" alt="Web kurir">
</p>

---

## 1. Nama Produk

**tiba.** — *Temukan jalan antarmu, tiba tepat waktu.*

Judul lengkap: *tiba.: Pengembangan Aplikasi Mobile GIS untuk Pemetaan Titik Gerbang dan Akses Pengiriman Paket di Permukiman Padat Kabupaten Sleman.*

| | |
| --- | --- |
| Jenis | Aplikasi Android (pemilik alamat) dan web (kurir) |
| Web kurir | https://tiba-nine.vercel.app |
| Cakupan area | Kabupaten Sleman, Daerah Istimewa Yogyakarta (Pogung dan sekitarnya) |

---

## 2. Deskripsi Produk

Pin peta biasa jatuh di tengah atap bangunan. Di permukiman padat dan kos-kosan, jalan terdekat dari pin sering berakhir di tembok belakang, sementara gerbang menghadap gang lain. Akibatnya kurir harus menelepon, bertanya, dan salah belok.

**tiba.** memisahkan dua titik yang biasanya disamakan:

- **B (bangunan):** lokasi rumah atau kos.
- **P (pintu masuk):** gerbang yang benar-benar bisa dicapai kurir dari jalan.

Penghuni menandai kedua titik itu di aplikasi, menambahkan foto patokan, akses motor dan mobil, serta petunjuk belokan terakhir. Setelah itu penghuni membagikan satu tautan ke kurir. Kurir membukanya di browser tanpa akun dan tanpa memasang aplikasi, lalu menekan **Navigasi ke gerbang** sehingga Google Maps langsung mengarah ke titik P.

**Fitur utama**

| Aplikasi (penghuni) | Web kurir |
| --- | --- |
| Login akun, data terpisah per pengguna | Dibuka tanpa akun |
| Rekam posisi GPS beserta akurasinya | Peta interaktif dengan pin gerbang |
| Tandai titik B dan P, geser P secara manual | "Seberapa jauh saya?": jarak dan arah ke gerbang |
| Foto patokan, akses kendaraan, petunjuk teks | Petunjuk belokan terakhir dan foto patokan |
| Peta semua alamat dalam tampilan 2D/3D dan satelit | Tombol salin koordinat |
| Tautan kurir 24 jam yang bisa dicabut | Navigasi ke gerbang lewat Google Maps |

**Keamanan data**

- Setiap akun hanya bisa membaca dan mengubah alamat miliknya (Row Level Security).
- Foto disimpan di penyimpanan privat dan ditampilkan lewat URL sementara (5 menit).
- Token tautan berupa kode acak 48 karakter. Database hanya menyimpan hash SHA-256-nya.
- Halaman kurir tidak menerima titik bangunan maupun identitas pemilik.

---

## 3. Komponen Pembangun Produk

| Komponen | Teknologi | Fungsi |
| --- | --- | --- |
| Kerangka aplikasi | Expo SDK 58, React Native, Expo Router, TypeScript | Aplikasi Android, navigasi layar, tab bawah |
| Peta aplikasi | `react-native-maps` (Google Maps) | Peta penanda B/P, tampilan 3D gedung, citra satelit |
| Lokasi | `expo-location` | Izin lokasi, posisi GPS, nilai akurasi |
| Analisis jarak | Rumus Haversine (WGS 84) | Jarak bangunan ke gerbang, jarak kurir ke gerbang |
| Foto | `expo-image-picker`, `base64-arraybuffer` | Ambil foto patokan dan unggah ke Storage |
| Basis data | Supabase PostgreSQL | Tabel `addresses`, `landmarks`, `share_links` |
| Autentikasi dan keamanan | Supabase Auth, Row Level Security | Login, pembatasan data per akun |
| Penyimpanan berkas | Supabase Storage (bucket privat) | Foto patokan |
| Web kurir | Next.js 16, Leaflet, Vercel | Halaman kurir, pemeriksaan token di server |
| Tampilan | DM Sans, `@expo/vector-icons` | Tipografi dan ikon |

**Arsitektur**

```
Aplikasi Android (penghuni)  ──►  Supabase  ◄──  Web kurir (Next.js di Vercel)
  login, simpan titik,            PostgreSQL + RLS     token diperiksa di server,
  unggah foto, buat tautan        Storage privat       peta Leaflet + OSM
```

**Struktur repositori**

```
├─ mobile/        Aplikasi Expo (src/app, src/components, src/lib, src/services)
├─ web/           Web kurir Next.js (app/a/[token] = halaman kurir)
├─ database/      schema.sql, policies.sql, functions.sql
└─ docs/          testing.md, screenshots/
```

---

## 4. Sumber Data

| Data | Sumber | Keterangan |
| --- | --- | --- |
| Titik bangunan (B) | Data primer: GPS perangkat pengguna (`expo-location`) atau ketukan pada peta | Lintang dan bujur WGS 84 (EPSG:4326), disertai nilai akurasi GPS dalam meter |
| Titik gerbang (P) | Data primer: GPS saat pengguna berdiri di gerbang, atau koreksi manual dengan menggeser pin | Sumber titik dicatat (`gps` atau `manual`) |
| Foto patokan | Data primer: kamera atau galeri pengguna | Satu foto per alamat, disimpan di Supabase Storage privat |
| Akses kendaraan dan petunjuk | Data primer: isian pengguna | Akses motor, akses mobil, teks belokan terakhir |
| Peta dasar aplikasi | Google Maps melalui `react-native-maps` | Peta jalan, citra satelit, gedung 3D |
| Peta dasar web kurir | © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors | Ubin peta jalan melalui Leaflet |
| Citra satelit web kurir | © Esri, Maxar, Earthstar Geographics (World Imagery) | Pilihan tampilan satelit |
| Data contoh | Alamat fiktif di sekitar Pogung, Kabupaten Sleman | Bukan alamat rumah sungguhan |

---

## 5. Tangkapan Layar Komponen Penting

### Aplikasi Android

<table>
  <tr>
    <td align="center" width="33%"><img src="docs/screenshots/login.png" width="220"><br><b>Masuk</b></td>
    <td align="center" width="33%"><img src="docs/screenshots/beranda.png" width="220"><br><b>Daftar alamat</b></td>
    <td align="center" width="33%"><img src="docs/screenshots/peta-3d.png" width="220"><br><b>Peta alamat 3D</b></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/tandai-gerbang.png" width="220"><br><b>Tandai bangunan dan gerbang</b></td>
    <td align="center"><img src="docs/screenshots/akses.png" width="220"><br><b>Akses dan petunjuk</b></td>
    <td align="center"><img src="docs/screenshots/detail.png" width="220"><br><b>Detail alamat</b></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/bagikan.png" width="220"><br><b>Bagikan ke kurir</b></td>
    <td align="center"><img src="docs/screenshots/profil.png" width="220"><br><b>Profil</b></td>
    <td align="center"><img src="docs/screenshots/splash.png" width="220"><br><b>Splash screen</b></td>
  </tr>
</table>

### Web kurir

<table>
  <tr>
    <td align="center" width="33%"><img src="docs/screenshots/web-kurir.png" width="220"><br><b>Halaman kurir</b></td>
    <td align="center" width="33%"><img src="docs/screenshots/web-jarak.png" width="220"><br><b>Seberapa jauh saya?</b></td>
    <td align="center" width="33%"><img src="docs/screenshots/tidak-aktif.png" width="220"><br><b>Tautan dicabut</b></td>
  </tr>
</table>

---

## Menjalankan Proyek

**Supabase**
1. Buat project, lalu jalankan `database/schema.sql` di SQL Editor.
2. Buat bucket Storage `landmarks` (Public dimatikan).
3. Jalankan `database/policies.sql`, lalu `database/functions.sql`.
4. Buat akun uji di Authentication → Users.

**Web kurir**
```bash
cd web
npm install
# web/.env.local
# SUPABASE_URL=...
# SUPABASE_SERVICE_ROLE_KEY=...   (hanya di server/Vercel)
npm run dev
```
Deploy ke Vercel dengan Root Directory `web` dan dua variabel di atas.

**Aplikasi**
```bash
cd mobile
npm install
# mobile/.env
# EXPO_PUBLIC_SUPABASE_URL=...
# EXPO_PUBLIC_SUPABASE_ANON_KEY=...
# EXPO_PUBLIC_WEB_URL=https://tiba-nine.vercel.app
npx expo start -c
```
Pindai QR dengan Expo Go (SDK 58), atau tekan `a` untuk emulator Android.

---

## Pengujian dan Batasan

Hasil uji lengkap ada di [`docs/testing.md`](docs/testing.md): dua titik tersimpan, izin lokasi ditolak, hak akses antarakun, tautan kurir tanpa login, dan pencabutan tautan.

Batasan prototipe: satu foto patokan per alamat, token tautan hanya ditampilkan sekali saat dibuat, perekaman jalur akses belum tersedia, dan baru diuji di Android.
