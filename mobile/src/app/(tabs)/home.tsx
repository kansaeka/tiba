import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { Alert, Pressable, RefreshControl, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RouteSketch } from '@/components/RouteSketch';
import { Button, C, F, s, Status, TopBar } from '@/components/ui';
import { haversineMeters } from '@/lib/location';
import { listAddresses } from '@/services/addresses';
import { activeLinkAddressIds } from '@/services/shareLinks';
import type { Address } from '@/types';

export default function Home() {
  const [items, setItems] = useState<Address[] | null>(null);
  const [linked, setLinked] = useState<Set<string>>(new Set());
  const [refreshing, setRefreshing] = useState(false);
  const [q, setQ] = useState('');

  const load = useCallback(async () => {
    try {
      const [rows, ids] = await Promise.all([listAddresses(), activeLinkAddressIds().catch(() => new Set<string>())]);
      setItems(rows);
      setLinked(ids);
    } catch (e: any) {
      Alert.alert('Gagal memuat alamat', e.message ?? String(e));
      setItems([]);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const shown = useMemo(() => {
    if (!items) return [];
    const k = q.trim().toLowerCase();
    if (!k) return items;
    return items.filter((a) => `${a.label} ${a.address_text ?? ''}`.toLowerCase().includes(k));
  }, [items, q]);

  const ready = items?.filter((a) => a.entrance_lat != null).length ?? 0;

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <TopBar
        back={false}
        right={
          items && items.length > 0 ? (
            <Button small icon="add" label="Tambah" onPress={() => router.push('/address/new')} />
          ) : null
        }
      />
      <ScrollView
        style={s.body}
        contentContainerStyle={s.bodyContent}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            colors={[C.green]}
            refreshing={refreshing}
            onRefresh={async () => {
              setRefreshing(true);
              await load();
              setRefreshing(false);
            }}
          />
        }
      >
        <Text style={s.title} accessibilityRole="header">
          Alamat saya
        </Text>
        <Text style={s.subtitle}>
          {items === null
            ? 'Memuat alamat…'
            : items.length === 0
              ? 'Belum ada alamat tersimpan.'
              : `${items.length} alamat, ${ready} siap dibagikan ke kurir.`}
        </Text>

        {items && items.length >= 4 ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: C.mint, borderRadius: 999, paddingHorizontal: 16, marginTop: 10 }}>
            <Ionicons name="search" size={18} color={C.muted} />
            <TextInput
              value={q}
              onChangeText={setQ}
              placeholder="Cari nama atau daerah"
              placeholderTextColor={C.faint}
              accessibilityLabel="Cari alamat"
              style={{ flex: 1, paddingVertical: 12, paddingHorizontal: 10, fontFamily: F.regular, fontSize: 16, color: C.ink }}
            />
          </View>
        ) : null}

        {items && items.length === 0 ? (
          <View style={{ marginTop: 18 }}>
            <View style={{ backgroundColor: C.mint, borderRadius: 26, padding: 14 }}>
              <RouteSketch height={190} />
            </View>
            <Text style={[s.h2, { marginTop: 22, fontSize: 22 }]}>Tunjukkan gerbangmu, bukan atap rumahmu.</Text>
            <Text style={s.body16}>
              Tandai bangunan dan pintu masuk yang bisa dicapai kurir, tambahkan patokan, lalu bagikan satu tautan.
            </Text>
            <View style={{ marginTop: 22 }}>
              <Button icon="add" label="Tambah alamat pertama" onPress={() => router.push('/address/new')} />
            </View>
          </View>
        ) : null}

        {shown.map((a) => {
          const hasP = a.entrance_lat != null && a.entrance_lng != null;
          const dist = hasP
            ? Math.round(haversineMeters({ lat: a.building_lat, lng: a.building_lng }, { lat: a.entrance_lat!, lng: a.entrance_lng! }))
            : null;
          return (
            <Pressable
              key={a.id}
              accessibilityRole="button"
              accessibilityLabel={`${a.label}, buka detail`}
              onPress={() => router.push({ pathname: '/address/[id]', params: { id: a.id } })}
              style={({ pressed }) => [s.card, { marginTop: 14 }, pressed && { backgroundColor: C.mint2 }]}
            >
              <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
                <View style={{ flex: 1 }}>
                  <Text style={s.cardTitle}>{a.label}</Text>
                  <Text style={s.meta}>
                    {[a.address_text, a.motor_access ? 'akses motor' : null, dist !== null ? `gerbang ${dist} m dari bangunan` : null]
                      .filter(Boolean)
                      .join(' · ')}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={C.faint} style={{ marginTop: 4 }} />
              </View>
              {linked.has(a.id) ? (
                <Status ok text="Tautan kurir aktif" />
              ) : hasP ? (
                <Status ok text="Siap dibagikan" />
              ) : (
                <Status ok={false} text="Lengkapi titik gerbang" />
              )}
            </Pressable>
          );
        })}

        {items && items.length > 0 && shown.length === 0 ? (
          <Text style={[s.body16, { marginTop: 20, color: C.muted }]}>Tidak ada alamat yang cocok dengan “{q}”.</Text>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}
