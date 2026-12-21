import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Switch, Text, View } from 'react-native';
import { Button, C, Chip, Field, s, Screen } from '@/components/ui';
import { getAddress, saveAccess } from '@/services/addresses';
import { CAR_ACCESS_LABEL, CarAccess } from '@/types';

export default function AccessStep() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [motor, setMotor] = useState(true);
  const [car, setCar] = useState<CarAccess>('stop_main_road');
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getAddress(id)
      .then((a) => {
        if (!a) return;
        setMotor(a.motor_access);
        setCar(a.car_access);
        setNote(a.access_note ?? '');
      })
      .catch(() => {});
  }, [id]);

  async function save() {
    setSaving(true);
    try {
      await saveAccess(id, { motor_access: motor, car_access: car, access_note: note.trim() });
      router.dismissAll();
      router.push({ pathname: '/address/[id]', params: { id } });
    } catch (e: any) {
      Alert.alert('Gagal menyimpan', e.message ?? String(e));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Screen
      tag="3 / 3"
      title="Cek akses"
      subtitle="Pilih kendaraan yang bisa masuk."
      footer={<Button label="Simpan alamat" onPress={save} loading={saving} disabled={note.trim().length < 5} />}
    >
      <View style={[s.card, { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }]}>
        <Text style={{ fontSize: 16, fontWeight: '700', color: C.text }}>
          Motor • {motor ? 'Bisa masuk' : 'Tidak bisa masuk'}
        </Text>
        <Switch value={motor} onValueChange={setMotor} trackColor={{ true: C.green }} />
      </View>

      <Text style={s.sectionLabel}>MOBIL</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
        {(Object.keys(CAR_ACCESS_LABEL) as CarAccess[]).map((k) => (
          <Chip key={k} label={CAR_ACCESS_LABEL[k]} active={car === k} onPress={() => setCar(k)} />
        ))}
      </View>

      <Field
        label="PETUNJUK DARI JALAN UTAMA"
        value={note}
        onChangeText={setNote}
        multiline
        style={{ minHeight: 110, textAlignVertical: 'top' }}
        placeholder="Masuk gang, lalu belok kanan di ujung tembok. Gerbang hijau ada di kiri."
      />
    </Screen>
  );
}
