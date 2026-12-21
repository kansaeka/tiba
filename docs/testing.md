# Hasil uji tiba.

Perangkat: Android Emulator (Expo Go SDK 58) dan browser untuk web kurir.
Tanggal: 22 Desember 2026

| No | Uji | Langkah | Hasil | Bukti |
| --- | --- | --- | --- | --- |
| U1 | Dua titik | Simpan alamat, buka ulang, geser P, simpan | Lulus / Gagal | screenshots/u1-titik.png |
| U2 | Izin ditolak | Tolak izin lokasi, pilih titik dengan ketuk peta | Lulus / Gagal | screenshots/u2-manual.png |
| U3 | Hak akses | Login akun B, beranda tidak menampilkan alamat akun A | Lulus / Gagal | screenshots/u3-akun-b.png |
| U4 | Tautan kurir | Buka tautan tanpa login, tekan Navigasi ke gerbang | Lulus / Gagal | screenshots/u4-kurir.png |
| U5 | Pencabutan | Cabut akses, muat ulang halaman kurir | Lulus / Gagal | screenshots/u5-tidak-aktif.png |

## Catatan dan batasan
- Foto patokan belum diuji di perangkat fisik (emulator tidak punya kamera nyata).
- Token tautan hanya ditampilkan sekali saat dibuat; tautan baru otomatis mencabut tautan lama.
- Perekaman jalur akses belum dibangun (pengembangan lanjutan).
