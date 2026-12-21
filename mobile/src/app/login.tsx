import { useState } from 'react';
import { Alert, Text } from 'react-native';
import { Button, C, Field, Screen } from '@/components/ui';
import { supabase } from '@/lib/supabase';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  async function signIn() {
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (error) Alert.alert('Gagal masuk', error.message);
    // Berhasil: layout otomatis pindah ke beranda karena sesi berubah.
  }

  return (
    <Screen
      back={false}
      title="Masuk"
      subtitle="Temukan jalan antarmu, tiba tepat waktu."
      footer={
        <Button label="Masuk" onPress={signIn} loading={busy} disabled={!email || !password} />
      }
    >
      <Field
        label="EMAIL"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
        autoComplete="email"
        placeholder="nama@contoh.com"
      />
      <Field
        label="KATA SANDI"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoComplete="password"
        placeholder="••••••••"
      />
      <Text style={{ color: C.muted, marginTop: 16, fontSize: 13 }}>
        Akun uji dibuat dari dashboard Supabase (Authentication → Users).
      </Text>
    </Screen>
  );
}
