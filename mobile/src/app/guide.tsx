import { router } from 'expo-router';
import { Text, View } from 'react-native';
import { RouteSketch } from '@/components/RouteSketch';
import { Button, C, F, s, Screen } from '@/components/ui';
import { useAuth } from '@/lib/auth';

const STEPS = [
  {
    title: 'Tandai bangunan, lalu gerbangnya',
    body: 'Pin B adalah atap rumah atau kosmu. Pin P adalah pintu masuk yang benar-benar bisa dicapai dari jalan. Geser P sampai tepat di depan gerbang, atau tekan “Saya sedang di gerbang” saat berdiri di sana.',
  },
  {
    title: 'Beri patokan yang terlihat dari jalan',
    body: 'Foto gerbang, warna cat, pohon, atau warung di sebelahnya. Hindari wajah orang dan pelat nomor.',
  },
  {
    title: 'Tulis belokan terakhir',
    body: 'Satu atau dua kalimat dari jalan utama: masuk gang mana, belok ke mana, gerbangnya di kiri atau kanan. Pilih juga apakah motor dan mobil bisa masuk.',
  },
  {
    title: 'Bagikan satu tautan',
    body: 'Kurir membukanya di browser tanpa akun dan tanpa aplikasi. Tautan berlaku 24 jam dan bisa kamu cabut kapan saja.',
  },
];

export default function Guide() {
  const { session } = useAuth();
  return (
    <Screen
      title="Cara kerja tiba."
      subtitle="Pin peta biasa jatuh di tengah atap. Kurir butuh pintu masuknya."
      footer={
        session ? <Button icon="add" label="Tambah alamat" onPress={() => router.push('/address/new')} /> : undefined
      }
    >
      <View style={{ backgroundColor: C.mint, borderRadius: 26, padding: 14, marginTop: 14 }}>
        <RouteSketch height={180} />
      </View>
      {STEPS.map((st, i) => (
        <View key={st.title} style={{ flexDirection: 'row', gap: 14, marginTop: 26 }}>
          <View style={{ alignItems: 'center' }}>
            <View style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: i === STEPS.length - 1 ? C.orange : C.green, marginTop: 5 }} />
            {i < STEPS.length - 1 ? <View style={{ width: 3, flex: 1, backgroundColor: C.mint2, marginTop: 6, borderRadius: 2 }} /> : null}
          </View>
          <View style={{ flex: 1, paddingBottom: 4 }}>
            <Text style={[s.h2, { fontSize: 18 }]}>{st.title}</Text>
            <Text style={s.body16}>{st.body}</Text>
          </View>
        </View>
      ))}
      <Text style={[s.meta, { marginTop: 26, fontFamily: F.medium }]}>
        Kurir menekan “Navigasi ke gerbang” dan Google Maps langsung mengarah ke titik P, bukan ke atap.
      </Text>
    </Screen>
  );
}
