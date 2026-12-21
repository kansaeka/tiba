import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, Image, Pressable, Text, View } from 'react-native';
import MapView, { Marker, Polyline } from 'react-native-maps';
import { Pin } from '@/components/RouteSketch';
import { Button, C, F, IconName, Loading, s, Screen, Section, Status } from '@/components/ui';
import { haversineMeters } from '@/lib/location';
import { openNavigation } from '@/lib/navigation';
import { deleteAddress, getAddress } from '@/services/addresses';
import { getLandmarks, LandmarkView } from '@/services/landmarks';
import { getActiveLink } from '@/services/shareLinks';
import { Address, CAR_ACCESS_LABEL, ShareLink } from '@/types';

export default function AddressDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [a, setA] = useState<Address | null | undefined>(undefined);
  const [photo, setPhoto] = useState<LandmarkView | null>(null);
  const [link, setLink] = useState<ShareLink | null>(null);
  const [deleting, setDeleting] = useState(false);

  useFocusEffect(
    useCallback(() => {
      getAddress(id).then(setA).catch(() => setA(null));
      getLandmarks(id)
        .then((rows) => setPhoto(rows[0] ?? null))
        .catch(() => setPhoto(null));
      getActiveLink(id).then(setLink).catch(() => setLink(null));
    }, [id]),
  );

  if (a === undefined) return <Loading />;
  if (a === null) {
    return (
      <Screen title="Alamat tidak ditemukan">
        <Text style={s.body16}>Alamat ini sudah dihapus atau bukan milik akun ini.</Text>
      </Screen>
    );
  }

  const hasP = a.entrance_lat != null && a.entrance_lng != null;
  const B = { latitude: a.building_lat, longitude: a.building_lng };
  const P = hasP ? { latitude: a.entrance_lat!, longitude: a.entrance_lng! } : null;
  const go = (step: 'point' | 'landmark' | 'access' | 'share') =>
    router.push({ pathname: `/address/[id]/${step}`, params: { id } });

  function confirmDelete() {
    Alert.alert('Hapus alamat ini?', 'Foto, petunjuk, dan semua tautan kurir ikut terhapus. Tindakan ini tidak bisa dibatalkan.', [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Hapus',
        style: 'destructive',
        onPress: async () => {
          setDeleting(true);
          try {
            await deleteAddress(id);
            router.dismissAll();
          } catch (e: any) {
            Alert.alert('Gagal menghapus', e.message ?? String(e));
            setDeleting(false);
          }
        },
      },
    ]);
  }

  const distance = P ? Math.round(haversineMeters({ lat: B.latitude, lng: B.longitude }, { lat: P.latitude, lng: P.longitude })) : null;

  return (
    <Screen
      title={a.label}
      subtitle={a.address_text ?? undefined}
      footer={
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <View style={{ flex: 1 }}>
            <Button icon="navigate" variant="secondary" label="Navigasi" disabled={!P} onPress={() => P && openNavigation(P.latitude, P.longitude)} />
          </View>
          <View style={{ flex: 1.3 }}>
            <Button icon="share-social" label="Bagikan ke kurir" onPress={() => go('share')} disabled={!P} />
          </View>
        </View>
      }
    >
      {link ? <Status ok text="Tautan kurir sedang aktif" /> : P ? <Status ok text="Siap dibagikan" /> : <Status ok={false} text="Gerbang belum ditandai" />}

      {/* Peta miring: bangunan, gerbang, dan belokan terakhir */}
      <View style={{ height: 250, borderRadius: 24, overflow: 'hidden', marginTop: 14, backgroundColor: C.mint }}>
        <MapView
          style={{ flex: 1 }}
          scrollEnabled={false}
          zoomEnabled={false}
          rotateEnabled={false}
          pitchEnabled={false}
          showsBuildings
          toolbarEnabled={false}
          initialCamera={{ center: P ?? B, zoom: 18.3, pitch: 50, heading: 20, altitude: 300 }}
        >
          {P ? <Polyline coordinates={[B, P]} strokeColor={C.orange} strokeWidth={3} lineDashPattern={[8, 8]} /> : null}
          <Marker coordinate={B} anchor={{ x: 0.5, y: 0.5 }}>
            <Pin kind="B" />
          </Marker>
          {P ? (
            <Marker coordinate={P} anchor={{ x: 0.5, y: 0.5 }}>
              <Pin kind="P" size={34} />
            </Marker>
          ) : null}
        </MapView>
      </View>
      <Text style={s.meta}>
        {P
          ? `Gerbang ${distance} m dari bangunan · titik P ${a.entrance_source === 'gps' ? 'dari GPS di depan gerbang' : 'dikoreksi manual'}`
          : 'Tandai pintu masuk supaya alamat ini bisa dibagikan.'}
      </Text>

      <Section title="Petunjuk dari jalan utama" right={<EditLink onPress={() => go('access')} />}>
        <View style={{ backgroundColor: C.mint, borderRadius: 20, padding: 16, marginTop: 10 }}>
          <Text style={{ fontFamily: F.semibold, fontSize: 18, lineHeight: 26, color: C.green }}>
            {a.access_note || 'Belum ada petunjuk.'}
          </Text>
        </View>
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 10 }}>
          <Fact icon="bicycle" text={a.motor_access ? 'Motor bisa masuk' : 'Motor tidak bisa masuk'} ok={a.motor_access} />
          <Fact icon="car-outline" text={CAR_ACCESS_LABEL[a.car_access]} ok={a.car_access === 'enter'} />
        </View>
      </Section>

      <Section title="Patokan" right={<EditLink onPress={() => go('landmark')} />}>
        {photo?.url ? (
          <>
            <Image source={{ uri: photo.url }} style={{ height: 210, borderRadius: 20, marginTop: 10 }} resizeMode="cover" />
            {photo.caption ? <Text style={s.meta}>{photo.caption}</Text> : null}
          </>
        ) : (
          <Text style={[s.body16, { color: C.muted }]}>Belum ada foto gerbang.</Text>
        )}
      </Section>

      <Section title="Kelola">
        <View style={{ gap: 8, marginTop: 10 }}>
          <Button icon="pin-outline" label="Ubah titik bangunan dan gerbang" variant="secondary" onPress={() => go('point')} />
          <Button icon="trash-outline" label="Hapus alamat" variant="danger" onPress={confirmDelete} loading={deleting} />
        </View>
      </Section>
    </Screen>
  );
}

function EditLink({ onPress }: { onPress: () => void }) {
  return (
    <Pressable onPress={onPress} hitSlop={10} accessibilityRole="button">
      <Text style={{ fontFamily: F.bold, fontSize: 15, color: C.green }}>Ubah</Text>
    </Pressable>
  );
}

function Fact({ icon, text, ok }: { icon: IconName; text: string; ok: boolean }) {
  return (
    <View style={{ flex: 1, borderRadius: 18, padding: 14, backgroundColor: ok ? C.mint : C.orangeSoft }}>
      <Ionicons name={icon} size={22} color={ok ? C.green : C.orange} />
      <Text style={{ fontFamily: F.semibold, fontSize: 14, lineHeight: 19, marginTop: 6, color: ok ? C.green : C.orange }}>{text}</Text>
    </View>
  );
}
