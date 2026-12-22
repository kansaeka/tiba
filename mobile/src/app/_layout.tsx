import {
  DMSans_400Regular,
  DMSans_500Medium,
  DMSans_600SemiBold,
  DMSans_700Bold,
  DMSans_800ExtraBold,
  useFonts,
} from '@expo-google-fonts/dm-sans';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { Splash } from '@/components/Splash';
import { C } from '@/components/ui';
import { AuthProvider, useAuth } from '@/lib/auth';

SplashScreen.preventAutoHideAsync().catch(() => {});

function RootStack() {
  const { session } = useAuth();
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.bg }, animation: 'slide_from_right' }}>
      {/* Belum login -> semua layar terkunci dialihkan ke Masuk. Sudah login -> Masuk dialihkan ke Alamat. */}
      <Stack.Protected guard={!session} redirectTo={{ name: '(tabs)' }}>
        <Stack.Screen name="login" options={{ animation: 'fade' }} />
      </Stack.Protected>
      <Stack.Protected guard={!!session} redirectTo={{ name: 'login' }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="address/new" />
        <Stack.Screen name="address/[id]/index" />
        <Stack.Screen name="address/[id]/point" />
        <Stack.Screen name="address/[id]/landmark" />
        <Stack.Screen name="address/[id]/access" />
        <Stack.Screen name="address/[id]/share" />
        <Stack.Screen name="privacy" />
        <Stack.Screen name="about" />
      </Stack.Protected>
      <Stack.Screen name="guide" />
    </Stack>
  );
}

function Shell() {
  const { loading } = useAuth();
  const [fontsLoaded, fontError] = useFonts({
    DMSans_400Regular,
    DMSans_500Medium,
    DMSans_600SemiBold,
    DMSans_700Bold,
    DMSans_800ExtraBold,
  });
  const fontsReady = fontsLoaded || !!fontError;
  const [splashGone, setSplashGone] = useState(false);

  // Splash native ditahan sampai font siap, lalu diganti splash animasi dengan warna yang sama.
  useEffect(() => {
    if (fontsReady) SplashScreen.hideAsync().catch(() => {});
  }, [fontsReady]);

  if (!fontsReady) return <View style={{ flex: 1, backgroundColor: C.green }} />;

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <StatusBar style={splashGone ? 'dark' : 'light'} />
      {!loading ? <RootStack /> : null}
      {!splashGone ? <Splash ready={!loading} onDone={() => setSplashGone(true)} /> : null}
    </View>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <Shell />
    </AuthProvider>
  );
}
