#!/usr/bin/env bash
# Pasang paket untuk aplikasi (mobile) dan web kurir setelah file baru disalin.
# Jalankan dari folder tiba:  bash perbarui.sh
set -e
cd "$(dirname "$0")"

if [ ! -f mobile/.env ]; then
  echo "PERINGATAN: mobile/.env tidak ditemukan. Salin .env lamamu ke folder mobile dulu."
fi
if [ ! -f web/.env.local ]; then
  echo "Catatan: web/.env.local tidak ada (hanya perlu untuk menjalankan web di laptop)."
fi

echo "== Memasang paket aplikasi (mobile) =="
(cd mobile && npm install)

echo "== Memasang paket web kurir =="
(cd web && npm install)

echo ""
echo "Selesai. Langkah berikutnya:"
echo "  1. cd mobile && npx expo start -c   lalu tekan a"
echo "  2. Untuk memperbarui web di Vercel:  git add . && git commit -m \"Desain baru\" && git push"
