import { router } from 'expo-router';
import { ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export const C = {
  green: '#123F33', // hijau tua (tombol utama, teks judul)
  greenSoft: '#E6EFE8', // hijau muda (tombol sekunder)
  orange: '#B5452B', // aksen (pin P, peringatan)
  text: '#1D2B26',
  muted: '#5B6B64',
  line: '#D9E2DC',
  bg: '#FFFFFF',
  danger: '#A12B1F',
};

/** Kerangka layar: baris "tiba." + label kanan, judul, subjudul, isi bergulir, tombol bawah. */
export function Screen(props: {
  tag?: string;
  title: string;
  subtitle?: string;
  back?: boolean;
  children: ReactNode;
  footer?: ReactNode;
  scroll?: boolean;
}) {
  const { tag, title, subtitle, back = true, children, footer, scroll = true } = props;
  const Body = scroll ? ScrollView : View;
  return (
    <SafeAreaView style={s.safe} edges={['top', 'bottom']}>
      <View style={s.topbar}>
        {back && router.canGoBack() ? (
          <Pressable onPress={() => router.back()} hitSlop={12}>
            <Text style={s.back}>‹ Kembali</Text>
          </Pressable>
        ) : (
          <Text style={s.brand}>tiba.</Text>
        )}
        {tag ? <Text style={s.tag}>{tag}</Text> : null}
      </View>
      <Body
        style={s.body}
        {...(scroll ? { contentContainerStyle: s.bodyContent, keyboardShouldPersistTaps: 'handled' as const } : {})}
      >
        <Text style={s.title}>{title}</Text>
        {subtitle ? <Text style={s.subtitle}>{subtitle}</Text> : null}
        {children}
      </Body>
      {footer ? <View style={s.footer}>{footer}</View> : null}
    </SafeAreaView>
  );
}

export function Button(props: {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger';
  disabled?: boolean;
  loading?: boolean;
}) {
  const { label, onPress, variant = 'primary', disabled, loading } = props;
  const bg = variant === 'primary' ? C.green : variant === 'danger' ? '#FBE9E6' : C.greenSoft;
  const fg = variant === 'primary' ? '#FFFFFF' : variant === 'danger' ? C.danger : C.green;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        s.btn,
        { backgroundColor: bg, opacity: disabled ? 0.45 : pressed ? 0.8 : 1 },
      ]}
    >
      {loading ? <ActivityIndicator color={fg} /> : <Text style={[s.btnText, { color: fg }]}>{label}</Text>}
    </Pressable>
  );
}

export function Field(props: TextInputProps & { label: string }) {
  const { label, style, ...rest } = props;
  return (
    <View style={{ marginTop: 14 }}>
      <Text style={s.label}>{label}</Text>
      <TextInput placeholderTextColor="#98A59F" style={[s.input, style]} {...rest} />
    </View>
  );
}

export function Chip(props: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={props.onPress}
      style={[s.chip, props.active ? { backgroundColor: C.green, borderColor: C.green } : null]}
    >
      <Text style={[s.chipText, props.active ? { color: '#fff' } : null]}>{props.label}</Text>
    </Pressable>
  );
}

export function Loading() {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: C.bg }}>
      <ActivityIndicator color={C.green} size="large" />
    </View>
  );
}

export const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  topbar: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 4,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  brand: { fontSize: 26, fontWeight: '800', color: C.green },
  back: { fontSize: 16, fontWeight: '600', color: C.green, paddingVertical: 6 },
  tag: { fontSize: 12, fontWeight: '700', color: C.muted, letterSpacing: 0.5 },
  body: { flex: 1 },
  bodyContent: { paddingHorizontal: 20, paddingBottom: 24 },
  title: { fontSize: 26, fontWeight: '800', color: C.green, marginTop: 8 },
  subtitle: { fontSize: 15, color: C.muted, marginTop: 4, marginBottom: 12 },
  footer: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 12, gap: 10 },
  btn: { minHeight: 50, borderRadius: 12, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 },
  btnText: { fontSize: 16, fontWeight: '700' },
  label: { fontSize: 12, fontWeight: '700', color: C.muted, letterSpacing: 0.4, marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderColor: C.line,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    color: C.text,
    backgroundColor: '#FAFCFB',
  },
  chip: {
    borderWidth: 1,
    borderColor: C.line,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  chipText: { fontSize: 14, fontWeight: '600', color: C.text },
  card: { borderWidth: 1, borderColor: C.line, borderRadius: 14, padding: 14, marginTop: 12 },
  cardTitle: { fontSize: 19, fontWeight: '800', color: C.green },
  meta: { fontSize: 14, color: C.muted, marginTop: 2 },
  accent: { fontSize: 14, fontWeight: '700', color: C.orange, marginTop: 6 },
  sectionLabel: { fontSize: 12, fontWeight: '700', color: C.muted, letterSpacing: 0.5, marginTop: 18 },
  body16: { fontSize: 16, color: C.text, marginTop: 4, lineHeight: 22 },
});
