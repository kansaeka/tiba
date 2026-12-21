import Constants from 'expo-constants';
import { Text, View } from 'react-native';
import { C, F, s, Screen } from '@/components/ui';

const STACK: [string, string][] = [
  ['Aplikasi', 'Expo, React Native, Expo Router, TypeScript'],
  ['Peta', 'react-native-maps (Google Maps), tampilan 3D gedung'],
  ['Lokasi', 'expo-location, jarak Haversine pada WGS 84'],
  ['Data', 'Supabase: Auth, PostgreSQL, Row Level Security, Storage privat'],
  ['Web kurir', 'Next.js di Vercel, Leaflet dan OpenStreetMap'],
];

export default function About() {
  return (
    <Screen title="Tentang tiba." subtitle="Pemetaan alamat digital dan akses pengiriman paket.">
      <View style={{ backgroundColor: C.green, borderRadius: 26, padding: 22, marginTop: 14 }}>
        <Text style={{ fontFamily: F.black, fontSize: 44, color: '#fff', letterSpacing: -1.5 }}>tiba.</Text>
        <Text style={{ fontFamily: F.medium, fontSize: 17, lineHeight: 24, color: '#CFE0D7', marginTop: 4 }}>
          Temukan jalan antarmu, tiba tepat waktu.
        </Text>
        <Text style={{ fontFamily: F.regular, fontSize: 14, color: '#9FBDAF', marginTop: 16 }}>
          Versi {Constants.expoConfig?.version ?? '1.0.0'}
        </Text>
      </View>

      <Text style={[s.h2, { marginTop: 28 }]}>Dibuat oleh</Text>
      <Text style={s.body16}>
        Khansa Eka Maulana{'\n'}Sarjana Terapan Sistem Informasi Geografis, Sekolah Vokasi UGM{'\n'}Responsi Pemrograman Geospasial Perangkat Bergerak Lanjut 2026
      </Text>

      <Text style={[s.h2, { marginTop: 28 }]}>Dibangun dengan</Text>
      <View style={{ marginTop: 8, gap: 2, backgroundColor: C.mint, borderRadius: 20, overflow: 'hidden' }}>
        {STACK.map(([k, v]) => (
          <View key={k} style={{ flexDirection: 'row', paddingHorizontal: 16, paddingVertical: 13, gap: 12, backgroundColor: C.mint }}>
            <Text style={{ width: 82, fontFamily: F.bold, fontSize: 14, color: C.green }}>{k}</Text>
            <Text style={{ flex: 1, fontFamily: F.regular, fontSize: 14, lineHeight: 20, color: C.ink }}>{v}</Text>
          </View>
        ))}
      </View>

      <Text style={[s.h2, { marginTop: 28 }]}>Batasan prototipe</Text>
      <Text style={s.body16}>
        Satu foto patokan per alamat. Perekaman jalur akses belum tersedia. Tautan kurir hanya ditampilkan sekali saat dibuat.
      </Text>
    </Screen>
  );
}
