import Ionicons from '@expo/vector-icons/Ionicons';
import * as ImagePicker from 'expo-image-picker';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Image, Pressable, Text, View } from 'react-native';
import { Button, C, F, Field, s, Screen } from '@/components/ui';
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
    allowsEditing: true,
    aspect: [4, 3],
  };

  async function fromCamera() {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Kamera tidak diizinkan', 'Pilih foto dari galeri sebagai gantinya.', [
        { text: 'Batal', style: 'cancel' },
        { text: 'Buka galeri', onPress: fromGallery },
      ]);
      return;
    }
    takeResult(await ImagePicker.launchCameraAsync(options));
  }

  async function fromGallery() {
    takeResult(await ImagePicker.launchImageLibraryAsync(options));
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
      Alert.alert('Foto belum terunggah', e.message ?? String(e), [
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
      step={{ now: 2, total: 3 }}
      title="Patokan lokasi"
      subtitle="Satu foto yang terlihat dari jalan membuat kurir yakin sudah di tempat yang benar."
      footer={
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <View style={{ flex: 1 }}>
            <Button label="Lewati" variant="secondary" onPress={next} disabled={saving} />
          </View>
          <View style={{ flex: 1.6 }}>
            <Button label="Lanjut ke akses" onPress={saveAndNext} loading={saving} />
          </View>
        </View>
      }
    >
      <Pressable
        onPress={fromCamera}
        accessibilityRole="button"
        accessibilityLabel={preview ? 'Ganti foto gerbang dengan kamera' : 'Ambil foto gerbang'}
        style={{ height: 240, borderRadius: 24, backgroundColor: C.mint, overflow: 'hidden', marginTop: 14, alignItems: 'center', justifyContent: 'center' }}
      >
        {preview ? (
          <Image source={{ uri: preview }} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
        ) : (
          <View style={{ alignItems: 'center', gap: 10 }}>
            <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: C.green, alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name="camera" size={28} color="#fff" />
            </View>
            <Text style={{ fontFamily: F.bold, fontSize: 17, color: C.green }}>Foto gerbang dari jalan</Text>
            <Text style={[s.meta, { textAlign: 'center', paddingHorizontal: 30 }]}>Ketuk untuk membuka kamera</Text>
          </View>
        )}
      </Pressable>

      <View style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}>
        <View style={{ flex: 1 }}>
          <Button icon="camera-outline" label="Kamera" variant="secondary" small onPress={fromCamera} />
        </View>
        <View style={{ flex: 1 }}>
          <Button icon="images-outline" label="Galeri" variant="secondary" small onPress={fromGallery} />
        </View>
      </View>

      <Field
        label="Keterangan foto"
        value={caption}
        onChangeText={setCaption}
        placeholder="Gerbang hijau dekat pohon mangga"
        hint="Hindari wajah orang dan pelat nomor kendaraan di foto."
      />
    </Screen>
  );
}
