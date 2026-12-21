import Ionicons from '@expo/vector-icons/Ionicons';
import Constants from 'expo-constants';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { C, F, IconName, s, TopBar } from '@/components/ui';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import { listAddresses } from '@/services/addresses';
import { activeLinkAddressIds } from '@/services/shareLinks';

type Stats = { total: number; ready: number; links: number };

export default function Profile() {
  const { session } = useAuth();
  const email = session?.user.email ?? '';
  const [stats, setStats] = useState<Stats | null>(null);

  useFocusEffect(
    useCallback(() => {
      Promise.all([listAddresses(), activeLinkAddressIds()])
        .then(([rows, ids]) =>
          setStats({ total: rows.length, ready: rows.filter((a) => a.entrance_lat != null).length, links: ids.size }),
        )
        .catch(() => setStats(null));
    }, []),
  );

  function confirmSignOut() {
    Alert.alert('Keluar dari akun?', 'Alamatmu tetap tersimpan dan muncul lagi saat kamu masuk.', [
      { text: 'Batal', style: 'cancel' },
      { text: 'Keluar', style: 'destructive', onPress: () => supabase.auth.signOut() },
    ]);
  }

  const since = session?.user.created_at ? new Date(session.user.created_at) : null;
  const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <TopBar back={false} />
      <ScrollView style={s.body} contentContainerStyle={s.bodyContent}>
        {/* Identitas */}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16, marginTop: 8 }}>
          <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: C.green, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ fontFamily: F.black, fontSize: 28, color: '#fff' }}>{(email[0] ?? 't').toUpperCase()}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[s.title, { fontSize: 26, lineHeight: 30, marginTop: 0 }]} numberOfLines={1} accessibilityRole="header">
              {email.split('@')[0] || 'Akun'}
            </Text>
            <Text style={s.meta} numberOfLines={1}>
              {email}
            </Text>
          </View>
        </View>

        {/* Ringkasan: angka nyata dari akun ini */}
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 24 }}>
          <Stat n={stats?.total} label="alamat tersimpan" />
          <Stat n={stats?.ready} label="gerbang ditandai" />
          <Stat n={stats?.links} label="tautan aktif" accent />
        </View>
        {since ? (
          <Text style={[s.meta, { marginTop: 12 }]}>
            Memakai tiba. sejak {since.getDate()} {BULAN[since.getMonth()]} {since.getFullYear()}.
          </Text>
        ) : null}

        <Group title="Panduan">
          <Row icon="map-outline" label="Cara kerja tiba." onPress={() => router.push('/guide')} />
          <Row icon="add-circle-outline" label="Tambah alamat baru" onPress={() => router.push('/address/new')} />
        </Group>

        <Group title="Keamanan dan data">
          <Row icon="shield-checkmark-outline" label="Privasi dan data" onPress={() => router.push('/privacy')} />
          <Row icon="information-circle-outline" label="Tentang aplikasi" onPress={() => router.push('/about')} />
        </Group>

        <Group title="Akun">
          <Row icon="log-out-outline" label="Keluar" danger onPress={confirmSignOut} />
        </Group>

        <Text style={[s.meta, { marginTop: 28, textAlign: 'center', color: C.faint }]}>
          tiba. versi {Constants.expoConfig?.version ?? '1.0.0'}
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

function Stat({ n, label, accent }: { n?: number; label: string; accent?: boolean }) {
  return (
    <View style={{ flex: 1, backgroundColor: accent ? C.green : C.mint, borderRadius: 20, padding: 14 }}>
      <Text style={{ fontFamily: F.black, fontSize: 32, color: accent ? '#fff' : C.green, letterSpacing: -1 }}>
        {n ?? '–'}
      </Text>
      <Text style={{ fontFamily: F.medium, fontSize: 13, lineHeight: 17, color: accent ? '#CFE0D7' : C.muted }}>{label}</Text>
    </View>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={{ marginTop: 28 }}>
      <Text style={[s.h2, { marginBottom: 10 }]} accessibilityRole="header">
        {title}
      </Text>
      <View style={{ backgroundColor: C.mint, borderRadius: 22, overflow: 'hidden', gap: 2 }}>{children}</View>
    </View>
  );
}

function Row(props: { icon: IconName; label: string; onPress: () => void; danger?: boolean }) {
  const color = props.danger ? C.danger : C.ink;
  return (
    <Pressable
      onPress={props.onPress}
      accessibilityRole="button"
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: 14,
        paddingHorizontal: 18,
        paddingVertical: 17,
        backgroundColor: pressed ? C.mint2 : C.mint,
      })}
    >
      <Ionicons name={props.icon} size={22} color={props.danger ? C.danger : C.green} />
      <Text style={{ flex: 1, fontFamily: F.semibold, fontSize: 16, color }}>{props.label}</Text>
      {!props.danger ? <Ionicons name="chevron-forward" size={18} color={C.faint} /> : null}
    </Pressable>
  );
}
