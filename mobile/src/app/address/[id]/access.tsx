import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { Button, C, Chip, F, Field, s, Screen, Section } from '@/components/ui';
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

  const tooShort = note.trim().length < 5;

  return (
    <Screen
      step={{ now: 3, total: 3 }}
      title="Cek akses"
      subtitle="Kendaraan apa yang bisa sampai ke gerbang, dan belokan terakhirnya."
      footer={<Button label="Simpan alamat" onPress={save} loading={saving} disabled={tooShort} />}
    >
      <Section title="Motor">
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}>
          {[true, false].map((v) => (
            <Pressable
              key={String(v)}
              onPress={() => setMotor(v)}
              accessibilityRole="radio"
              accessibilityState={{ selected: motor === v }}
              style={{
                flex: 1,
                borderRadius: 20,
                padding: 16,
                backgroundColor: motor === v ? C.green : C.mint,
              }}
            >
              <Ionicons name={v ? 'bicycle' : 'close-circle-outline'} size={24} color={motor === v ? '#fff' : C.green} />
              <Text style={{ fontFamily: F.bold, fontSize: 16, marginTop: 8, color: motor === v ? '#fff' : C.ink }}>
                {v ? 'Bisa masuk' : 'Tidak bisa'}
              </Text>
            </Pressable>
          ))}
        </View>
      </Section>

      <Section title="Mobil">
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
          {(Object.keys(CAR_ACCESS_LABEL) as CarAccess[]).map((k) => (
            <Chip key={k} label={CAR_ACCESS_LABEL[k]} active={car === k} onPress={() => setCar(k)} />
          ))}
        </View>
      </Section>

      <Field
        label="Petunjuk dari jalan utama"
        value={note}
        onChangeText={setNote}
        multiline
        style={{ minHeight: 120, textAlignVertical: 'top', paddingTop: 14 }}
        placeholder="Masuk gang di sebelah warung biru, belok kanan di ujung tembok. Gerbang hijau di kiri."
        hint={tooShort ? 'Tulis minimal satu kalimat pendek.' : `${note.trim().length} karakter. Kalimat ini tampil besar di halaman kurir.`}
      />
      <Text style={[s.meta, { marginTop: 14 }]}>Contoh yang membantu: nama gang, arah belok, warna gerbang, sisi kiri atau kanan.</Text>
    </Screen>
  );
}
