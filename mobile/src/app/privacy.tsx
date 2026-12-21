import { Text, View } from 'react-native';
import { C, F, s, Screen } from '@/components/ui';

const ITEMS: { title: string; body: string }[] = [
  {
    title: 'Yang disimpan',
    body: 'Nama alamat, alamat singkat, koordinat bangunan dan gerbang, perkiraan akurasi GPS, akses kendaraan, petunjuk, dan satu foto patokan. Semua terhubung ke akunmu.',
  },
  {
    title: 'Siapa yang bisa melihat',
    body: 'Hanya akunmu. Database menolak akun lain membaca, mengubah, atau menghapus alamat dan fotomu (Row Level Security). Foto disimpan di penyimpanan privat, bukan publik.',
  },
  {
    title: 'Yang dilihat kurir',
    body: 'Hanya nama alamat, titik gerbang, akses kendaraan, petunjuk, dan foto patokan. Titik bangunan dan akunmu tidak ikut dikirim ke halaman kurir.',
  },
  {
    title: 'Tautan kurir',
    body: 'Setiap tautan memakai kode acak 48 karakter. Yang disimpan hanya sidik (hash) kodenya, jadi kode asli tidak bisa dibaca dari database. Tautan habis dalam 24 jam, dan membuat tautan baru otomatis mencabut yang lama.',
  },
  {
    title: 'Foto di tautan',
    body: 'Foto ditampilkan lewat alamat sementara yang kedaluwarsa dalam 5 menit. Setelah tautan dicabut, alamat foto baru tidak lagi diterbitkan.',
  },
  {
    title: 'Menghapus',
    body: 'Menghapus alamat juga menghapus fotonya dari penyimpanan, beserta semua tautan kurirnya.',
  },
];

export default function Privacy() {
  return (
    <Screen title="Privasi dan data" subtitle="Alamat rumah adalah data pribadi. Begini tiba. memperlakukannya.">
      {ITEMS.map((it, i) => (
        <View key={it.title} style={{ marginTop: 22, backgroundColor: i === 2 ? C.mint : 'transparent', borderRadius: 20, padding: i === 2 ? 16 : 0 }}>
          <Text style={[s.h2, { fontSize: 18 }]}>{it.title}</Text>
          <Text style={s.body16}>{it.body}</Text>
        </View>
      ))}
      <Text style={[s.meta, { marginTop: 26, fontFamily: F.medium }]}>
        Prototipe responsi PGPBL. Jangan memakai alamat rumah sungguhan di data contoh yang dipublikasikan.
      </Text>
    </Screen>
  );
}
