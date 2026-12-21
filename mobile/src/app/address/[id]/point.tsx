import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { EntrancePicker, PickerValue } from '@/components/EntrancePicker';
import { Button, Field, Loading, s, Screen, Status } from '@/components/ui';
import { getCurrentLocation, LatLng } from '@/lib/location';
import { getAddress, saveAddressPoints } from '@/services/addresses';
import type { EntranceSource } from '@/types';

// Pusat cadangan bila GPS ditolak: kawasan Pogung/UGM
const FALLBACK: LatLng = { lat: -7.7713, lng: 110.3776 };

export default function PointStep() {
  const { id, isNew } = useLocalSearchParams<{ id: string; isNew?: string }>();
  const [ready, setReady] = useState(false);
  const [center, setCenter] = useState<LatLng>(FALLBACK);
  const [value, setValue] = useState<PickerValue>({ building: null, entrance: null });
  const [source, setSource] = useState<EntranceSource>('manual');
  const [manualMoved, setManualMoved] = useState(false);
  const [accuracy, setAccuracy] = useState<number | null>(null);
  const [gpsDenied, setGpsDenied] = useState(false);
  const [label, setLabel] = useState('');
  const [addressText, setAddressText] = useState('');
  const [locating, setLocating] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      if (!isNew) {
        try {
          const a = await getAddress(id);
          if (a) {
            setLabel(a.label);
            setAddressText(a.address_text ?? '');
            const b = { lat: a.building_lat, lng: a.building_lng };
            const p = a.entrance_lat != null && a.entrance_lng != null ? { lat: a.entrance_lat, lng: a.entrance_lng } : null;
            setValue({ building: b, entrance: p });
            setCenter(p ?? b);
            setAccuracy(a.gps_accuracy_m);
            setSource(a.entrance_source ?? 'manual');
            setManualMoved(a.entrance_source === 'manual');
            setReady(true);
            return;
          }
        } catch {
          // lanjut seperti alamat baru
        }
      }
      const fix = await getCurrentLocation();
      if (fix) {
        setCenter(fix);
        setValue({ building: { lat: fix.lat, lng: fix.lng }, entrance: null });
        setAccuracy(fix.accuracy);
      } else {
        setGpsDenied(true);
      }
      setReady(true);
    })();
  }, [id, isNew]);

  /** Pemilik berdiri di gerbang: titik P diambil dari GPS. */
  async function useMyPositionForEntrance() {
    setLocating(true);
    const fix = await getCurrentLocation();
    setLocating(false);
    if (!fix) {
      setGpsDenied(true);
      Alert.alert('Lokasi tidak tersedia', 'Izin lokasi ditolak atau GPS mati. Ketuk peta untuk memilih titik.');
      return;
    }
    setValue((v) => ({ building: v.building ?? { lat: fix.lat, lng: fix.lng }, entrance: { lat: fix.lat, lng: fix.lng } }));
    setAccuracy(fix.accuracy);
    setSource('gps');
    setManualMoved(false);
  }

  async function save() {
    if (!value.building || !value.entrance) return;
    setSaving(true);
    try {
      await saveAddressPoints({
        id,
        label: label.trim(),
        address_text: addressText.trim() || null,
        building_lat: value.building.lat,
        building_lng: value.building.lng,
        entrance_lat: value.entrance.lat,
        entrance_lng: value.entrance.lng,
        entrance_source: source,
        gps_accuracy_m: accuracy,
      });
      router.push({ pathname: '/address/[id]/landmark', params: { id } });
    } catch (e: any) {
      Alert.alert('Gagal menyimpan', `${e.message ?? e}\n\nPeriksa koneksi lalu tekan simpan lagi. Alamat tidak akan tergandakan.`);
    } finally {
      setSaving(false);
    }
  }

  if (!ready) return <Loading />;

  const canSave = !!value.building && !!value.entrance && label.trim().length > 0;

  return (
    <Screen
      step={{ now: 1, total: 3 }}
      title="Tandai gerbang"
      subtitle="Tandai bangunan, lalu taruh pin P di pintu masuk yang bisa dicapai kurir."
      footer={
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <View style={{ flex: 1 }}>
            <Button icon="locate" label="Saya di gerbang" variant="secondary" onPress={useMyPositionForEntrance} loading={locating} />
          </View>
          <View style={{ flex: 1.15 }}>
            <Button label="Simpan, lanjut" onPress={save} loading={saving} disabled={!canSave} />
          </View>
        </View>
      }
    >
      <EntrancePicker
        center={center}
        value={value}
        accuracy={accuracy}
        onChange={setValue}
        onEntranceManual={() => {
          setSource('manual');
          setManualMoved(true);
        }}
      />

      <View style={{ marginTop: 4 }}>
        {gpsDenied ? (
          <Status ok={false} text="GPS tidak tersedia, pilih titik di peta" />
        ) : accuracy ? (
          <Status ok={accuracy <= 15} text={`Akurasi GPS sekitar ${Math.round(accuracy)} m`} />
        ) : null}
        {manualMoved && value.entrance ? (
          <Text style={[s.meta, { marginTop: 6 }]}>Titik P dikoreksi manual.</Text>
        ) : source === 'gps' && value.entrance ? (
          <Text style={[s.meta, { marginTop: 6 }]}>Titik P diambil dari GPS di depan gerbang.</Text>
        ) : null}
      </View>

      <Field label="Nama alamat" value={label} onChangeText={setLabel} placeholder="Kos Melati" />
      <Field
        label="Daerah"
        value={addressText}
        onChangeText={setAddressText}
        placeholder="Pogung, Sleman"
        hint="Boleh dikosongkan. Tampil di bawah nama untuk kurir."
      />
    </Screen>
  );
}
