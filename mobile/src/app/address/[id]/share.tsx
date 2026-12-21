import Ionicons from '@expo/vector-icons/Ionicons';
import * as Clipboard from 'expo-clipboard';
import { useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Alert, Linking, Share, Text, View } from 'react-native';
import { Button, C, F, Loading, s, Screen } from '@/components/ui';
import { getAddress } from '@/services/addresses';
import { createShareLink, formatExpiry, getActiveLink, revokeShareLink } from '@/services/shareLinks';
import type { Address, ShareLink } from '@/types';

export default function ShareScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [addr, setAddr] = useState<Address | null>(null);
  const [active, setActive] = useState<ShareLink | null | undefined>(undefined);
  const [url, setUrl] = useState<string | null>(null); // hanya ada setelah dibuat di sesi layar ini
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  const reload = useCallback(async () => {
    try {
      const [a, link] = await Promise.all([getAddress(id), getActiveLink(id)]);
      setAddr(a);
      setActive(link);
    } catch (e: any) {
      Alert.alert('Gagal memuat', e.message ?? String(e));
      setActive(null);
    }
  }, [id]);

  useEffect(() => {
    reload();
  }, [reload]);

  async function create() {
    if (!process.env.EXPO_PUBLIC_WEB_URL) {
      Alert.alert('Alamat web belum diisi', 'Isi EXPO_PUBLIC_WEB_URL di mobile/.env, lalu jalankan ulang Expo.');
      return;
    }
    setBusy(true);
    try {
      const res = await createShareLink(id, 24);
      setUrl(res.url);
      setCopied(false);
      await reload();
    } catch (e: any) {
      Alert.alert('Gagal membuat tautan', e.message ?? String(e));
    } finally {
      setBusy(false);
    }
  }

  async function copy() {
    if (!url) return;
    await Clipboard.setStringAsync(url);
    setCopied(true);
  }

  function confirmRevoke() {
    if (!active) return;
    Alert.alert('Cabut akses?', 'Kurir yang membuka tautan ini setelahnya akan melihat “Tautan tidak aktif”.', [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Cabut',
        style: 'destructive',
        onPress: async () => {
          setBusy(true);
          try {
            await revokeShareLink(active.id);
            setUrl(null);
            await reload();
          } catch (e: any) {
            Alert.alert('Gagal mencabut', e.message ?? String(e));
          } finally {
            setBusy(false);
          }
        },
      },
    ]);
  }

  if (active === undefined) return <Loading />;

  return (
    <Screen
      title="Bagikan ke kurir"
      subtitle={addr ? `${addr.label}${addr.address_text ? ', ' + addr.address_text : ''}` : undefined}
      footer={
        active && url ? (
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <View style={{ flex: 1 }}>
              <Button icon="eye-outline" variant="secondary" label="Pratinjau" onPress={() => Linking.openURL(url)} />
            </View>
            <View style={{ flex: 1.3 }}>
              <Button icon="share-social" label="Bagikan" onPress={() => Share.share({ message: `Petunjuk gerbang ${addr?.label ?? ''}: ${url}` })} />
            </View>
          </View>
        ) : (
          <Button label={active ? 'Buat tautan baru' : 'Buat tautan 24 jam'} onPress={create} loading={busy} />
        )
      }
    >
      {/* Kartu tautan: bidang penuh hijau saat aktif */}
      <View style={{ borderRadius: 26, padding: 22, marginTop: 16, backgroundColor: active ? C.green : C.mint }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Ionicons name={active ? 'link' : 'link-outline'} size={24} color={active ? '#fff' : C.green} />
          <Text style={{ fontFamily: F.black, fontSize: 22, color: active ? '#fff' : C.green }}>
            {active ? 'Tautan aktif' : 'Belum ada tautan'}
          </Text>
        </View>
        <Text style={{ fontFamily: F.medium, fontSize: 15, lineHeight: 21, marginTop: 8, color: active ? '#CFE0D7' : C.muted }}>
          {active
            ? `Berlaku hingga ${formatExpiry(active.expires_at)}. Siapa pun yang memegang tautan ini bisa melihat gerbang, foto, dan petunjuk.`
            : 'Tautan berlaku 24 jam, bisa dibuka tanpa akun, dan bisa kamu cabut kapan saja.'}
        </Text>

        {active && url ? (
          <View style={{ marginTop: 16, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 16, padding: 14 }}>
            <Text selectable style={{ fontFamily: F.semibold, fontSize: 14, color: '#fff' }} numberOfLines={2}>
              {url}
            </Text>
            <View style={{ marginTop: 12, alignSelf: 'flex-start' }}>
              <Button small icon={copied ? 'checkmark' : 'copy-outline'} variant="secondary" label={copied ? 'Tersalin' : 'Salin tautan'} onPress={copy} />
            </View>
          </View>
        ) : active ? (
          <Text style={{ fontFamily: F.regular, fontSize: 14, lineHeight: 20, marginTop: 12, color: '#CFE0D7' }}>
            Tautan hanya ditampilkan sekali saat dibuat. Buat tautan baru untuk menyalinnya lagi; tautan lama otomatis dicabut.
          </Text>
        ) : null}
      </View>

      <Text style={[s.h2, { marginTop: 28 }]}>Yang dilihat kurir</Text>
      <Text style={s.body16}>
        Nama alamat, titik gerbang di peta, petunjuk belokan terakhir, akses motor dan mobil, foto patokan, dan tombol navigasi ke gerbang. Titik bangunan dan akunmu tidak ikut terlihat.
      </Text>

      {active ? (
        <View style={{ marginTop: 24 }}>
          <Button icon="close-circle-outline" label="Cabut akses sekarang" variant="danger" onPress={confirmRevoke} disabled={busy} />
        </View>
      ) : null}
    </Screen>
  );
}
