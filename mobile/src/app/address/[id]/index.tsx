import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, Image, Text, View } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { Button, C, Loading, s, Screen } from '@/components/ui';
import { haversineMeters } from '@/lib/location';
import { openNavigation } from '@/lib/navigation';
import { deleteAddress, getAddress } from '@/services/addresses';
import { getLandmarks, LandmarkView } from '@/services/landmarks';
import { Address, CAR_ACCESS_LABEL } from '@/types';

export default function AddressDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [a, setA] = useState<Address | null | undefined>(undefined);
  const [photo, setPhoto] = useState<LandmarkView | null>(null);
  const [deleting, setDeleting] = useState(false);

  useFocusEffect(
    useCallback(() => {
      getAddress(id).then(setA).catch(() => setA(null));
      getLandmarks(id)
        .then((rows) => setPhoto(rows[0] ?? null))
        .catch(() => setPhoto(null));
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

  const hasEntrance = a.entrance_lat != null && a.entrance_lng != null;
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

  const distance = hasEntrance
    ? Math.round(
        haversineMeters({ lat: a.building_lat, lng: a.building_lng }, { lat: a.entrance_lat!, lng: a.entrance_lng! }),
      )
    : null;

  return (
    <Screen
      tag="DETAIL"
      title={a.label}
      subtitle={a.address_text ?? undefined}
      footer={
        <>
          <Button label="Bagikan alamat" onPress={() => go('share')} disabled={!hasEntrance} />
          <Button
            label="Navigasi ke gerbang"
            variant="secondary"
            disabled={!hasEntrance}
            onPress={() => openNavigation(a.entrance_lat!, a.entrance_lng!)}
          />
        </>
      }
    >
      <View style={{ height: 200, borderRadius: 14, overflow: 'hidden', marginTop: 4 }}>
        <MapView
          style={{ flex: 1 }}
          liteMode
          scrollEnabled={false}
          zoomEnabled={false}
          initialRegion={{
            latitude: a.entrance_lat ?? a.building_lat,
            longitude: a.entrance_lng ?? a.building_lng,
            latitudeDelta: 0.002,
            longitudeDelta: 0.002,
          }}
        >
          <Marker coordinate={{ latitude: a.building_lat, longitude: a.building_lng }} title="Bangunan" pinColor="green" />
          {hasEntrance ? (
            <Marker coordinate={{ latitude: a.entrance_lat!, longitude: a.entrance_lng! }} title="Pintu masuk" pinColor="orange" />
          ) : null}
        </MapView>
      </View>

      {!hasEntrance ? (
        <Text style={[s.accent, { marginTop: 10 }]}>Gerbang belum ditandai. Lengkapi titik P sebelum membagikan.</Text>
      ) : (
        <Text style={s.meta}>
          Bangunan ke gerbang ± {distance} m • titik P {a.entrance_source === 'gps' ? 'dari GPS' : 'dikoreksi manual'}
        </Text>
      )}

      <Text style={s.sectionLabel}>AKSES</Text>
      <Text style={s.body16}>
        Motor {a.motor_access ? 'bisa masuk' : 'tidak bisa masuk'} • {CAR_ACCESS_LABEL[a.car_access]}
      </Text>

      <Text style={s.sectionLabel}>PETUNJUK</Text>
      <Text style={s.body16}>{a.access_note || '—'}</Text>

      <Text style={s.sectionLabel}>PATOKAN</Text>
      {photo?.url ? (
        <>
          <Image source={{ uri: photo.url }} style={{ height: 180, borderRadius: 12, marginTop: 8 }} resizeMode="cover" />
          {photo.caption ? <Text style={s.meta}>{photo.caption}</Text> : null}
        </>
      ) : (
        <Text style={s.body16}>Belum ada foto.</Text>
      )}

      <Text style={s.sectionLabel}>UBAH</Text>
      <View style={{ gap: 8, marginTop: 8 }}>
        <Button label="Ubah titik" variant="secondary" onPress={() => go('point')} />
        <Button label="Ubah patokan" variant="secondary" onPress={() => go('landmark')} />
        <Button label="Ubah akses dan petunjuk" variant="secondary" onPress={() => go('access')} />
        <Button label="Hapus alamat" variant="danger" onPress={confirmDelete} loading={deleting} />
      </View>
      <Text style={{ color: C.muted, fontSize: 12, marginTop: 10 }}>ID: {a.id.slice(0, 8)}</Text>
    </Screen>
  );
}
