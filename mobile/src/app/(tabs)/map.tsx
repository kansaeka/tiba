import { router, useFocusEffect } from 'expo-router';
import { Fragment, useCallback, useRef, useState } from 'react';
import { Dimensions, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import MapView, { Marker, Polyline } from 'react-native-maps';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Pin } from '@/components/RouteSketch';
import { Button, C, F, IconButton, s } from '@/components/ui';
import { getCurrentLocation, haversineMeters } from '@/lib/location';
import { openNavigation } from '@/lib/navigation';
import { listAddresses } from '@/services/addresses';
import type { Address } from '@/types';

const W = Dimensions.get('window').width;
const CARD_W = W - 56;
const GAP = 12;
const FALLBACK = { latitude: -7.7713, longitude: 110.3776 }; // Pogung, Sleman

type Pt = { latitude: number; longitude: number };
const bOf = (a: Address): Pt => ({ latitude: a.building_lat, longitude: a.building_lng });
const pOf = (a: Address): Pt | null =>
  a.entrance_lat != null && a.entrance_lng != null ? { latitude: a.entrance_lat, longitude: a.entrance_lng } : null;

export default function MapTab() {
  const map = useRef<MapView>(null);
  const list = useRef<FlatList<Address>>(null);
  const [items, setItems] = useState<Address[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [sel, setSel] = useState(0);
  const [is3d, setIs3d] = useState(true);
  const [satellite, setSatellite] = useState(false);

  const flyTo = useCallback(
    (a: Address, tilt = is3d) => {
      const target = pOf(a) ?? bOf(a);
      map.current?.animateCamera(
        { center: target, zoom: 18.5, pitch: tilt ? 62 : 0, heading: tilt ? 28 : 0 },
        { duration: 900 },
      );
    },
    [is3d],
  );

  const fitAll = useCallback((rows: Address[]) => {
    const pts = rows.flatMap((a) => [bOf(a), ...(pOf(a) ? [pOf(a)!] : [])]);
    if (pts.length === 0) return;
    if (pts.length <= 2) {
      map.current?.animateCamera({ center: pts[pts.length - 1], zoom: 17.5, pitch: 0, heading: 0 }, { duration: 700 });
      return;
    }
    map.current?.fitToCoordinates(pts, {
      edgePadding: { top: 140, right: 60, bottom: 260, left: 60 },
      animated: true,
    });
  }, []);

  useFocusEffect(
    useCallback(() => {
      let alive = true;
      listAddresses()
        .then((rows) => {
          if (!alive) return;
          setItems(rows);
          setLoaded(true);
          const i = Math.min(sel, Math.max(rows.length - 1, 0));
          setSel(i);
          if (rows[i]) setTimeout(() => flyTo(rows[i]), 350);
        })
        .catch(() => setLoaded(true));
      return () => {
        alive = false;
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []),
  );

  function select(i: number, scroll = true) {
    setSel(i);
    if (items[i]) flyTo(items[i]);
    if (scroll) list.current?.scrollToIndex({ index: i, animated: true });
  }

  function toggle3d() {
    const next = !is3d;
    setIs3d(next);
    if (items[sel]) flyTo(items[sel], next);
    else map.current?.animateCamera({ pitch: next ? 62 : 0, heading: next ? 28 : 0 }, { duration: 600 });
  }

  async function locateMe() {
    const fix = await getCurrentLocation();
    if (fix) {
      map.current?.animateCamera(
        { center: { latitude: fix.lat, longitude: fix.lng }, zoom: 17.5, pitch: is3d ? 55 : 0 },
        { duration: 800 },
      );
    }
  }

  return (
    <View style={{ flex: 1, backgroundColor: C.mint }}>
      <MapView
        ref={map}
        style={StyleSheet.absoluteFill}
        initialCamera={{ center: FALLBACK, zoom: 15, pitch: 0, heading: 0, altitude: 1000 }}
        mapType={satellite ? 'hybrid' : 'standard'}
        showsBuildings
        showsUserLocation
        showsCompass={false}
        showsMyLocationButton={false}
        toolbarEnabled={false}
        pitchEnabled
        rotateEnabled
        mapPadding={{ top: 0, right: 0, bottom: 230, left: 0 }}
      >
        {items.map((a, i) => {
          const p = pOf(a);
          const active = i === sel;
          return (
            <Fragment key={a.id}>
              {p ? (
                <Polyline coordinates={[bOf(a), p]} strokeColor={C.orange} strokeWidth={3} lineDashPattern={[8, 8]} />
              ) : null}
              <Marker coordinate={bOf(a)} anchor={{ x: 0.5, y: 0.5 }} onPress={() => select(i)} title={a.label}>
                <Pin kind="B" size={active ? 30 : 24} />
              </Marker>
              {p ? (
                <Marker coordinate={p} anchor={{ x: 0.5, y: 0.5 }} onPress={() => select(i)} title={`${a.label} — gerbang`}>
                  <Pin kind="P" size={active ? 36 : 26} />
                </Marker>
              ) : null}
            </Fragment>
          );
        })}
      </MapView>

      {/* Bilah atas: judul + kontrol peta */}
      <SafeAreaView edges={['top']} style={st.top} pointerEvents="box-none">
        <View style={st.titleBlock}>
          <Text style={st.title}>Peta alamat</Text>
          <Text style={st.sub}>
            {loaded ? `${items.length} alamat · ${is3d ? 'tampilan 3D' : 'tampilan 2D'}` : 'Memuat…'}
          </Text>
        </View>
        <View style={st.controls}>
          <IconButton icon="cube-outline" text={is3d ? '3D' : '2D'} label="Ganti tampilan 2D atau 3D" active={is3d} onPress={toggle3d} />
          <IconButton
            icon={satellite ? 'map' : 'earth'}
            label={satellite ? 'Tampilkan peta jalan' : 'Tampilkan citra satelit'}
            active={satellite}
            onPress={() => setSatellite((v) => !v)}
          />
          <IconButton icon="scan-outline" label="Tampilkan semua alamat" onPress={() => fitAll(items)} />
          <IconButton icon="navigate-outline" label="Ke posisi saya" onPress={locateMe} />
        </View>
      </SafeAreaView>

      {/* Kartu alamat di bawah */}
      <View style={st.bottom} pointerEvents="box-none">
        {loaded && items.length === 0 ? (
          <View style={[st.card, { width: W - 32, marginHorizontal: 16 }]}>
            <Text style={s.cardTitle}>Belum ada titik untuk dipetakan</Text>
            <Text style={s.meta}>Setiap alamat yang kamu simpan akan muncul di sini sebagai B dan P.</Text>
            <View style={{ marginTop: 14 }}>
              <Button icon="add" label="Tambah alamat" onPress={() => router.push('/address/new')} />
            </View>
          </View>
        ) : (
          <FlatList
            ref={list}
            data={items}
            keyExtractor={(a) => a.id}
            horizontal
            showsHorizontalScrollIndicator={false}
            snapToInterval={CARD_W + GAP}
            decelerationRate="fast"
            contentContainerStyle={{ paddingHorizontal: 28 - GAP / 2 }}
            getItemLayout={(_, i) => ({ length: CARD_W + GAP, offset: (CARD_W + GAP) * i, index: i })}
            onMomentumScrollEnd={(e) => {
              const i = Math.round(e.nativeEvent.contentOffset.x / (CARD_W + GAP));
              if (i !== sel && items[i]) select(i, false);
            }}
            renderItem={({ item: a, index: i }) => {
              const p = pOf(a);
              const dist = p ? Math.round(haversineMeters({ lat: a.building_lat, lng: a.building_lng }, { lat: p.latitude, lng: p.longitude })) : null;
              return (
                <Pressable
                  onPress={() => select(i, false)}
                  style={[st.card, { width: CARD_W, marginHorizontal: GAP / 2 }, i === sel && { backgroundColor: '#FFFFFF' }]}
                  accessibilityLabel={`${a.label}${i === sel ? ', dipilih' : ''}`}
                >
                  <Text style={s.cardTitle} numberOfLines={1}>
                    {a.label}
                  </Text>
                  <Text style={s.meta} numberOfLines={1}>
                    {[a.address_text, dist !== null ? `gerbang ${dist} m dari bangunan` : 'gerbang belum ditandai']
                      .filter(Boolean)
                      .join(' · ')}
                  </Text>
                  <View style={{ flexDirection: 'row', gap: 8, marginTop: 14 }}>
                    <View style={{ flex: 1 }}>
                      <Button
                        small
                        icon="navigate"
                        label="Navigasi"
                        disabled={!p}
                        onPress={() => p && openNavigation(p.latitude, p.longitude)}
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Button
                        small
                        variant="secondary"
                        label="Detail"
                        onPress={() => router.push({ pathname: '/address/[id]', params: { id: a.id } })}
                      />
                    </View>
                  </View>
                </Pressable>
              );
            }}
          />
        )}
      </View>
    </View>
  );
}

const st = StyleSheet.create({
  top: { position: 'absolute', left: 0, right: 0, top: 0, flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 8 },
  titleBlock: { backgroundColor: '#FFFFFF', borderRadius: 20, paddingHorizontal: 16, paddingVertical: 10, alignSelf: 'flex-start', marginTop: 8, elevation: 3, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 6, shadowOffset: { width: 0, height: 2 } },
  title: { fontFamily: F.black, fontSize: 20, color: C.green, letterSpacing: -0.5 },
  sub: { fontFamily: F.medium, fontSize: 13, color: C.muted, marginTop: 1 },
  controls: { gap: 10, marginTop: 8 },
  bottom: { position: 'absolute', left: 0, right: 0, bottom: 14 },
  card: {
    backgroundColor: C.mint,
    borderRadius: 24,
    padding: 18,
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
  },
});
