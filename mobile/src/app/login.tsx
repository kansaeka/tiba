import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RouteSketch } from '@/components/RouteSketch';
import { Button, C, F, Field, s } from '@/components/ui';
import { supabase } from '@/lib/supabase';

type Mode = 'masuk' | 'daftar';

function pesanError(message: string) {
  if (message.includes('Invalid login')) return 'Email atau kata sandi tidak cocok.';
  if (message.includes('already registered')) return 'Email ini sudah terdaftar. Silakan masuk.';
  if (message.includes('Password should be')) return 'Kata sandi minimal 6 karakter.';
  if (message.includes('valid email') || message.includes('invalid format')) return 'Format email belum benar.';
  return message;
}

export default function Login() {
  const [mode, setMode] = useState<Mode>('masuk');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);

  const daftar = mode === 'daftar';
  const tooShort = daftar && password.length > 0 && password.length < 6;
  const mismatch = daftar && confirm.length > 0 && confirm !== password;
  const canSubmit = !!email && !!password && (!daftar || (password.length >= 6 && confirm === password));

  async function submit() {
    if (!canSubmit) return;
    setBusy(true);
    if (daftar) {
      const { data, error } = await supabase.auth.signUp({ email: email.trim(), password });
      setBusy(false);
      if (error) {
        Alert.alert('Belum bisa mendaftar', pesanError(error.message));
        return;
      }
      // Konfirmasi email mati: sesi langsung aktif dan layout pindah ke beranda.
      if (!data.session) {
        Alert.alert('Cek email kamu', 'Kami mengirim tautan konfirmasi. Setelah dikonfirmasi, masuk dengan email dan kata sandi ini.');
        setMode('masuk');
      }
      return;
    }
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (error) Alert.alert('Belum bisa masuk', pesanError(error.message));
  }

  function switchMode() {
    setMode(daftar ? 'masuk' : 'daftar');
    setConfirm('');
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
              <RouteSketch inverse height={daftar ? 110 : 150} />
            </View>
          </SafeAreaView>

          <View style={{ paddingHorizontal: 24, paddingTop: 22, paddingBottom: 24, flex: 1 }}>
            <Text style={[s.h2, { fontSize: 24 }]} accessibilityRole="header">
              {daftar ? 'Buat akun baru' : 'Masuk ke akunmu'}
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
              autoComplete={daftar ? 'new-password' : 'password'}
              textContentType={daftar ? 'newPassword' : 'password'}
              placeholder={daftar ? 'Minimal 6 karakter' : 'Kata sandi akunmu'}
              hint={tooShort ? 'Kata sandi minimal 6 karakter.' : undefined}
              onSubmitEditing={daftar ? undefined : submit}
            />
            {daftar ? (
              <Field
                label="Ulangi kata sandi"
                value={confirm}
                onChangeText={setConfirm}
                secureTextEntry
                autoComplete="new-password"
                textContentType="newPassword"
                placeholder="Ketik ulang kata sandi"
                hint={mismatch ? 'Kata sandi belum sama.' : undefined}
                onSubmitEditing={submit}
              />
            ) : null}

            <View style={{ marginTop: 24 }}>
              <Button label={daftar ? 'Daftar dan masuk' : 'Masuk'} onPress={submit} loading={busy} disabled={!canSubmit} />
            </View>

            <Pressable onPress={switchMode} style={{ marginTop: 16, alignSelf: 'center', padding: 8 }} accessibilityRole="button">
              <Text style={{ fontFamily: F.regular, fontSize: 15, color: C.muted }}>
                {daftar ? 'Sudah punya akun? ' : 'Belum punya akun? '}
                <Text style={{ fontFamily: F.bold, color: C.green }}>{daftar ? 'Masuk' : 'Daftar'}</Text>
              </Text>
            </Pressable>
            <Pressable onPress={() => router.push('/guide')} style={{ marginTop: 4, alignSelf: 'center', padding: 8 }} accessibilityRole="link">
              <Text style={{ fontFamily: F.semibold, fontSize: 15, color: C.green }}>Bagaimana tiba. bekerja?</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}
