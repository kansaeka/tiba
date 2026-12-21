import * as ImagePicker from 'expo-image-picker';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Image, Text, View } from 'react-native';
import { Button, C, Field, Screen } from '@/components/ui';
import { getLandmarks, LandmarkView, updateCaption, uploadLandmark } from '@/services/landmarks';

type Picked = { uri: string; base64: string };

export default function LandmarkStep() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [existing, setExisting] = useState<LandmarkView | null>(null);
  const [picked, setPicked] = useState<Picked | null>(null);
  const [caption, setCaption] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getLandmarks(id)
      .then((rows) => {
        if (rows[0]) {
          setExisting(rows[0]);
          setCaption(rows[0].caption ?? '');
        }
      })
      .catch(() => {});
  }, [id]);

  const options: ImagePicker.ImagePickerOptions = {
    mediaTypes: ['images'],
    quality: 0.5,
    base64: true,
    allowsEditing: false,
  };

  async function fromCamera() {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Kamera ditolak', 'Pilih foto dari galeri sebagai gantinya.', [
        { text: 'Batal', style: 'cancel' },
        { text: 'Buka galeri', onPress: fromGallery },
      ]);
      return;
    }
    const res = await ImagePicker.launchCameraAsync(options);
    takeResult(res);
  }

  async function fromGallery() {
    const res = await ImagePicker.launchImageLibraryAsync(options);
    takeResult(res);
  }

  function takeResult(res: ImagePicker.ImagePickerResult) {
    if (res.canceled) return;
    const a = res.assets[0];
    if (!a?.base64) {
      Alert.alert('Foto tidak terbaca', 'Coba ambil foto lagi.');
      return;
    }
    setPicked({ uri: a.uri, base64: a.base64 });
  }

  const next = () => router.push({ pathname: '/address/[id]/access', params: { id } });

  async function saveAndNext() {
    setSaving(true);
    try {
      if (picked) {
        await uploadLandmark(id, picked.base64, caption.trim() || null);
      } else if (existing && caption !== (existing.caption ?? '')) {
        await updateCaption(existing.id, caption.trim() || null);
      }
      next();
    } catch (e: any) {
      Alert.alert('Unggah foto gagal', e.message ?? String(e), [
        { text: 'Coba lagi', onPress: saveAndNext },
        { text: 'Lewati foto', onPress: next },
      ]);
    } finally {
      setSaving(false);
    }
  }

  const preview = picked?.uri ?? existing?.url ?? null;

  return (
    <Screen
      tag="2 / 3"
      title="Patokan lokasi"
      subtitle="Tambahkan ciri yang tampak dari jalan."
      footer={
        <>
          <Button label="Lanjut ke akses" onPress={saveAndNext} loading={saving} />
          <Button label="Lewati foto" variant="secondary" onPress={next} disabled={saving} />
        </>
      }
    >
      <View
        style={{
          height: 220,
          borderRadius: 14,
          backgroundColor: '#E6EFE8',
          overflow: 'hidden',
          alignItems: 'center',
          justifyContent: 'center',
          marginTop: 6,
        }}
      >
        {preview ? (
          <Image source={{ uri: preview }} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
        ) : (
          <Text style={{ color: C.muted }}>Belum ada foto gerbang</Text>
        )}
      </View>

      <View style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}>
        <View style={{ flex: 1 }}>
          <Button label="Kamera" variant="secondary" onPress={fromCamera} />
        </View>
        <View style={{ flex: 1 }}>
          <Button label="Galeri" variant="secondary" onPress={fromGallery} />
        </View>
      </View>

      <Field
        label="KETERANGAN FOTO"
        value={caption}
        onChangeText={setCaption}
        placeholder="Gerbang hijau dekat pohon"
      />
      <Text style={{ color: C.muted, fontSize: 13, marginTop: 10 }}>
        Hindari wajah orang dan pelat nomor kendaraan di foto.
      </Text>
    </Screen>
  );
}
