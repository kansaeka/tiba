# tiba.

Pemetaan alamat digital untuk pengiriman paket. Penghuni menandai **titik bangunan** dan **titik gerbang** secara terpisah, menambahkan patokan dan petunjuk belokan terakhir, lalu membagikannya ke kurir lewat satu tautan yang berlaku 24 jam dan bisa dicabut.

> Pin peta biasa jatuh di tengah atap. Di permukiman padat dan kos-kosan, jalan terdekat dari pin sering berakhir di tembok belakang, sementara gerbang menghadap gang lain. tiba. mengarahkan kurir ke pintu masuk, bukan ke atap.

Proyek responsi **Pemrograman Geospasial Perangkat Bergerak Lanjut (PGPBL) 2026**
Sarjana Terapan Sistem Informasi Geografis, Sekolah Vokasi Universitas Gadjah Mada.

| | |
| --- | --- |
| Pembuat | Khansa Eka Maulana |
| Aplikasi | Android (Expo / React Native) |
| Web kurir | https://tiba-nine.vercel.app |

---

## Tampilan

| Peta alamat 3D | Tandai gerbang | Detail alamat | Bagikan ke kurir |
| --- | --- | --- | --- |
| ![Peta](docs/screenshots/peta-3d.png) | ![Tandai gerbang](docs/screenshots/tandai-gerbang.png) | ![Detail](docs/screenshots/detail.png) | ![Bagikan](docs/screenshots/bagikan.png) |

| Web kurir | Tautan dicabut |
| --- | --- |
| ![Web kurir](docs/screenshots/web-kurir.png) | ![Tidak aktif](docs/screenshots/tidak-aktif.png) |

---

## Fitur

**Aplikasi (pemilik alamat)**

- Login email dan kata sandi (Supabase Auth), sesi tetap tersimpan saat aplikasi ditutup.
- Wizard tiga langkah untuk alamat baru:
  1. **Tandai gerbang**: posisi GPS beserta akurasinya, pin B (bangunan) dan pin P (pintu masuk) yang bisa digeser, tombol "Saya di gerbang" untuk mengambil P dari GPS, label sumber titik (GPS atau dikoreksi manual), dan jarak B–P.
  2. **Patokan**: satu foto gerbang dari kamera atau galeri beserta keterangannya. Langkah ini boleh dilewati.
  3. **Cek akses**: motor bisa masuk atau tidak, akses mobil, dan petunjuk dari jalan utama.
- **Tab Peta**: semua alamat tampil sebagai B dan P dengan jalur putus-putus. Ada tampilan 3D (kamera miring dengan gedung tiga dimensi), pilihan peta jalan atau satelit, tombol tampilkan semua, posisi saya, dan kartu alamat yang bisa digeser.
- **Tab Profil**: ringkasan akun (jumlah alamat, gerbang ditandai, tautan aktif), halaman Cara kerja, Privasi dan data, serta Tentang.
- **Berbagi**: tautan kurir 24 jam, salin atau bagikan, pratinjau sebagai kurir, dan cabut akses.
- Navigasi ke titik gerbang lewat Google Maps.

**Web kurir (tanpa akun)**

- Peta interaktif (Leaflet + OpenStreetMap, ada pilihan citra satelit) dengan pin gerbang.
- Tombol **"Seberapa jauh saya?"** yang menghitung jarak dan arah dari posisi kurir ke gerbang.
- Petunjuk belokan terakhir, akses motor dan mobil, foto patokan, dan tombol salin koordinat.
- Tombol **Navigasi ke gerbang** yang membuka Google Maps dengan tujuan titik P.
- Tautan yang salah, kedaluwarsa, dicabut, atau alamatnya terhapus menampilkan "Tautan ini sudah tidak aktif".

---

## Cara kerja

```
Aplikasi Android (pemilik)  ──►  Supabase  ◄──  Web kurir (Next.js di Vercel)
  - Auth, RLS per akun           - PostgreSQL       - membaca lewat server
  - unggah foto                  - Storage privat   - token diperiksa di server
  - buat / cabut tautan          - fungsi create_share_link
```

1. Pemilik menyimpan alamat. ID alamat dibuat di HP, sehingga menyimpan ulang setelah jaringan putus tidak membuat alamat ganda (`upsert`).
2. Saat pemilik membuat tautan, database membuat token acak 48 karakter, menyimpan **hash SHA-256**-nya saja, dan mengembalikan token asli sekali ke aplikasi. Tautan lama alamat itu otomatis dicabut.
3. Kurir membuka `https://<web>/a/<token>`. Server Next.js menghitung hash token, mencocokkannya dengan memakai kunci service role (yang hanya ada di server), memeriksa masa berlaku dan status pencabutan, lalu membuat URL foto yang kedaluwarsa dalam 5 menit.
4. Halaman kurir hanya menerima nama alamat, titik gerbang, akses, petunjuk, dan foto. Titik bangunan, ID alamat, dan akun pemilik tidak dikirim ke browser.

---

## Teknologi

| Bagian | Teknologi |
| --- | --- |
| Aplikasi | Expo SDK 58, React Native, Expo Router, TypeScript |
| Peta aplikasi | `react-native-maps` (Google Maps, tampilan 3D gedung) |
| Lokasi | `expo-location`, jarak Haversine pada WGS 84 |
| Foto | `expo-image-picker`, `base64-arraybuffer` |
| Tampilan | DM Sans (`@expo-google-fonts/dm-sans`), `@expo/vector-icons` |
| Backend | Supabase: Auth, PostgreSQL, Row Level Security, Storage privat |
| Web kurir | Next.js 16 (App Router), Leaflet, OpenStreetMap, Vercel |

---

## Struktur repositori

```
tiba/
├─ mobile/                       Aplikasi Expo
│  ├─ src/
│  │  ├─ app/                    Rute (Expo Router)
│  │  │  ├─ _layout.tsx          Font, splash, penjaga sesi
│  │  │  ├─ (tabs)/              Tab Alamat, Peta, Profil
│  │  │  ├─ address/[id]/        Wizard titik, patokan, akses, detail, bagikan
│  │  │  ├─ login.tsx · guide.tsx · privacy.tsx · about.tsx
│  │  ├─ components/             UI, EntrancePicker, Splash, RouteSketch
│  │  ├─ lib/                    Supabase, auth, lokasi, navigasi, id
│  │  ├─ services/               addresses, landmarks, shareLinks
│  │  └─ types.ts
│  ├─ app.json
│  └─ package.json
├─ web/                          Web kurir (Next.js)
│  ├─ app/
│  │  ├─ page.tsx                Halaman depan
│  │  └─ a/[token]/              Halaman kurir (server + peta klien)
│  └─ lib/supabaseAdmin.ts       Client service role, hanya di server
├─ database/
│  ├─ schema.sql                 Tabel addresses, landmarks, share_links
│  ├─ policies.sql               RLS tabel dan Storage
│  └─ functions.sql              create_share_link
├─ docs/
│  ├─ testing.md                 Hasil uji
│  └─ screenshots/
└─ perbarui.sh                   Pasang paket mobile dan web
```

---

## Menjalankan proyek

### Prasyarat

- Node.js versi LTS dan Git.
- Akun [Supabase](https://supabase.com) dan [Vercel](https://vercel.com).
- HP Android dengan **Expo Go** terbaru (SDK 58), atau Android Emulator dengan image Google Play.

### 1. Supabase

1. Buat project baru (region Southeast Asia/Singapore disarankan).
2. Di **SQL Editor**, jalankan `database/schema.sql`.
3. Di **Storage**, buat bucket `landmarks` dengan **Public dimatikan**.
4. Jalankan `database/policies.sql`, lalu `database/functions.sql`.
5. Di **Authentication → Sign In / Providers → Email**, matikan *Confirm email* untuk pengujian.
6. Di **Authentication → Users → Add user**, buat akun uji dan centang *Auto Confirm User*.
7. Catat **Project URL**, **publishable/anon key**, dan **secret/service_role key** dari **Project Settings → API Keys**.

### 2. Web kurir

```bash
cd web
npm install
```

Buat `web/.env.local`:

```
SUPABASE_URL=https://xxxxxxxx.supabase.co
SUPABASE_SERVICE_ROLE_KEY=sb_secret_xxxxxxxx
```

```bash
npm run dev        # http://localhost:3000
```

Deploy ke Vercel: import repositori ini, atur **Root Directory** ke `web`, isi dua variabel di atas pada **Environment Variables**, lalu deploy. Setiap `git push` ke cabang utama akan memicu deploy ulang.

### 3. Aplikasi

```bash
cd mobile
npm install
```

Buat `mobile/.env`:

```
EXPO_PUBLIC_SUPABASE_URL=https://xxxxxxxx.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_xxxxxxxx
EXPO_PUBLIC_WEB_URL=https://tiba-nine.vercel.app
```

```bash
npx expo start -c
```

Pindai QR dengan Expo Go, atau tekan `a` untuk membuka di emulator. Di emulator, atur lokasi lewat **Extended controls → Location**.

Pasang paket hanya dengan `npx expo install <paket>` supaya versinya cocok dengan SDK. Cek dengan `npx expo-doctor`.

> **Penting:** secret/service_role key melewati RLS. Kunci ini hanya boleh ada di `web/.env.local` dan di Vercel, tidak pernah di `mobile/` atau di repositori. File `.env` dan `.env.local` sudah masuk `.gitignore`.

---

## Model data

| Tabel | Isi utama |
| --- | --- |
| `addresses` | `label`, `address_text`, `building_lat/lng`, `entrance_lat/lng`, `entrance_source` (`gps`/`manual`), `gps_accuracy_m`, `motor_access`, `car_access` (`enter`/`stop_main_road`/`none`), `access_note` |
| `landmarks` | `address_id`, `storage_path` (`{uid}/{address_id}/{uuid}.jpg`), `caption` |
| `share_links` | `address_id`, `token_hash` (SHA-256), `expires_at`, `revoked_at` |

Koordinat disimpan sebagai lintang dan bujur WGS 84. Semua tabel memakai Row Level Security: setiap akun hanya bisa membaca dan mengubah alamat miliknya. Pengguna anonim tidak punya akses ke tabel mana pun.

---

## Pengujian

Ringkasan dari `docs/testing.md`:

| No | Uji | Hasil yang diharapkan |
| --- | --- | --- |
| U1 | Dua titik | Setelah dibuka ulang dan P digeser, B tetap dan P pindah |
| U2 | Izin lokasi ditolak | Titik tetap bisa dipilih dengan mengetuk peta |
| U3 | Hak akses | Akun B tidak melihat alamat atau foto akun A |
| U4 | Tautan kurir | Halaman terbuka tanpa login, navigasi menuju titik P |
| U5 | Pencabutan | Setelah dicabut, halaman kurir menampilkan "tidak aktif" |

---

## Batasan

- Satu foto patokan per alamat.
- Token tautan hanya ditampilkan sekali saat dibuat. Membuat tautan baru otomatis mencabut yang lama.
- Perekaman jalur akses dari jalan utama ke gerbang belum tersedia.
- Diuji di Android (emulator dan Expo Go). Belum diuji di iOS.
- Data contoh di repositori memakai lokasi fiktif. Jangan mengunggah alamat rumah sungguhan.

## Pengembangan lanjutan

- Perekaman jalur akses (GeoJSON LineString) yang ditampilkan di web kurir.
- Banyak foto patokan dengan koordinat masing-masing.
- Integrasi dengan sistem ekspedisi, misalnya tautan tiba. tercetak di resi.

---

## Atribusi

- Data peta web kurir © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors.
- Citra satelit web kurir © Esri, Maxar, Earthstar Geographics.
- Peta aplikasi menggunakan Google Maps melalui `react-native-maps`.
