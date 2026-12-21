import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, Pressable, RefreshControl, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, C, s } from '@/components/ui';
import { supabase } from '@/lib/supabase';
import { listAddresses } from '@/services/addresses';
import type { Address } from '@/types';

export default function Home() {
  const [items, setItems] = useState<Address[] | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      setItems(await listAddresses());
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

  function confirmSignOut() {
    Alert.alert('Keluar dari akun?', undefined, [
      { text: 'Batal', style: 'cancel' },
      { text: 'Keluar', style: 'destructive', onPress: () => supabase.auth.signOut() },
    ]);
  }

  return (
    <SafeAreaView style={s.safe} edges={['top', 'bottom']}>
      <View style={s.topbar}>
        <Text style={s.brand}>tiba.</Text>
        <Pressable onPress={confirmSignOut} hitSlop={10}>
          <Text style={s.tag}>KELUAR</Text>
        </Pressable>
      </View>
      <ScrollView
        style={s.body}
        contentContainerStyle={s.bodyContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={async () => {
              setRefreshing(true);
              await load();
              setRefreshing(false);
            }}
          />
        }
      >
        <Text style={s.title}>Alamat saya</Text>
        <Text style={s.subtitle}>
          {items === null ? 'Memuat…' : `${items.length} alamat tersimpan`}
        </Text>

        {items?.map((a) => (
          <Pressable
            key={a.id}
            style={s.card}
            onPress={() => router.push({ pathname: '/address/[id]', params: { id: a.id } })}
          >
            <Text style={s.cardTitle}>{a.label}</Text>
            {a.address_text ? <Text style={s.meta}>{a.address_text}</Text> : null}
            <Text style={[s.accent, !a.entrance_lat && { color: C.muted }]}>
              {a.entrance_lat ? 'Gerbang ditandai' : 'Gerbang belum ditandai'}
              {a.motor_access ? '  •  Akses motor' : ''}
            </Text>
          </Pressable>
        ))}
      </ScrollView>
      <View style={s.footer}>
        <Button label="+  Tambah alamat" onPress={() => router.push('/address/new')} />
      </View>
    </SafeAreaView>
  );
}
