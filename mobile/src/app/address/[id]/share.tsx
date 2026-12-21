import { useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Alert, Linking, Share, Text, View } from 'react-native';
import { Button, C, Loading, s, Screen } from '@/components/ui';
import { getAddress } from '@/services/addresses';
import {
  createShareLink,
  formatExpiry,
  getActiveLink,
  revokeShareLink,
} from '@/services/shareLinks';
import type { Address, ShareLink } from '@/types';

export default function ShareScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [addr, setAddr] = useState<Address | null>(null);
  const [active, setActive] = useState<ShareLink | null | undefined>(undefined);
  const [url, setUrl] = useState<string | null>(null); // hanya ada setelah dibuat di sesi layar ini
  const [busy, setBusy] = useState(false);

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
      Alert.alert('Alamat web belum diisi', 'Isi EXPO_PUBLIC_WEB_URL di mobile/.env, lalu restart Expo.');
      return;
    }
    setBusy(true);
    try {
      const res = await createShareLink(id, 24);
      setUrl(res.url);
      await reload();
    } catch (e: any) {
      Alert.alert('Gagal membuat tautan', e.message ?? String(e));
    } finally {
      setBusy(false);
    }
  }

  function confirmRevoke() {
    if (!active) return;
    Alert.alert('Cabut akses?', 'Kurir yang membuka tautan ini setelahnya akan melihat "Tautan tidak aktif".', [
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
      tag="BERBAGI"
      title="Bagikan alamat"
      subtitle={addr ? `${addr.label}${addr.address_text ? ' / ' + addr.address_text : ''}` : undefined}
    >
      {active ? (
        <View style={s.card}>
          <Text style={s.cardTitle}>Tautan aktif</Text>
          <Text style={s.meta}>Berlaku hingga {formatExpiry(active.expires_at)}</Text>
          <Text style={[s.meta, { marginTop: 8 }]}>
            Siapa pun dengan tautan dapat melihat gerbang, foto, dan petunjuk akses.
          </Text>
          {url ? (
            <Text selectable style={{ marginTop: 10, color: C.green, fontWeight: '600' }}>
              {url}
            </Text>
          ) : (
            <Text style={[s.accent, { color: C.muted }]}>
              Tautan hanya ditampilkan sekali saat dibuat. Buat tautan baru untuk menyalinnya lagi.
            </Text>
          )}
        </View>
      ) : (
        <View style={s.card}>
          <Text style={s.cardTitle}>Belum ada tautan aktif</Text>
          <Text style={s.meta}>Tautan berlaku 24 jam dan bisa dicabut kapan saja.</Text>
        </View>
      )}

      <View style={{ gap: 10, marginTop: 16 }}>
        {active && url ? (
          <>
            <Button label="Bagikan tautan" onPress={() => Share.share({ message: url })} />
            <Button label="Pratinjau sebagai kurir" variant="secondary" onPress={() => Linking.openURL(url)} />
          </>
        ) : (
          <Button label={active ? 'Buat tautan baru' : 'Buat tautan'} onPress={create} loading={busy} />
        )}
        {active ? <Button label="Cabut akses" variant="danger" onPress={confirmRevoke} disabled={busy} /> : null}
      </View>
    </Screen>
  );
}
