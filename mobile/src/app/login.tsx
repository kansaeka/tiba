import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RouteSketch } from '@/components/RouteSketch';
import { Button, C, F, Field, s } from '@/components/ui';
import { supabase } from '@/lib/supabase';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  async function signIn() {
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (error) {
      Alert.alert(
        'Belum bisa masuk',
        error.message.includes('Invalid login') ? 'Email atau kata sandi tidak cocok.' : error.message,
      );
    }
  }

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1 }}>
          {/* Bidang hijau: wordmark dan gambar gagasan */}
          <SafeAreaView edges={['top']} style={{ backgroundColor: C.green, paddingHorizontal: 24, paddingBottom: 26 }}>
            <Text style={{ fontFamily: F.black, fontSize: 58, lineHeight: 64, color: '#fff', letterSpacing: -2.5, marginTop: 28 }}>
              tiba.
            </Text>
            <Text style={{ fontFamily: F.medium, fontSize: 18, lineHeight: 25, color: '#BFD6CB', marginTop: 4 }}>
              Tunjukkan gerbangmu, bukan atap rumahmu.
            </Text>
            <View style={{ marginTop: 22 }}>
              <RouteSketch inverse height={150} />
            </View>
          </SafeAreaView>

          <View style={{ paddingHorizontal: 24, paddingTop: 22, paddingBottom: 24, flex: 1 }}>
            <Text style={[s.h2, { fontSize: 24 }]} accessibilityRole="header">
              Masuk ke akunmu
            </Text>
            <Field
              label="Email"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
              autoComplete="email"
              textContentType="emailAddress"
              placeholder="nama@contoh.com"
            />
            <Field
              label="Kata sandi"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoComplete="password"
              textContentType="password"
              placeholder="Kata sandi akunmu"
              onSubmitEditing={signIn}
            />
            <View style={{ marginTop: 24 }}>
              <Button label="Masuk" onPress={signIn} loading={busy} disabled={!email || !password} />
            </View>
            <Pressable onPress={() => router.push('/guide')} style={{ marginTop: 18, alignSelf: 'center', padding: 8 }} accessibilityRole="link">
              <Text style={{ fontFamily: F.semibold, fontSize: 15, color: C.green }}>Bagaimana tiba. bekerja?</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}
