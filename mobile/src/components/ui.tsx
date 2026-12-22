import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { ComponentProps, ReactNode } from 'react';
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

/* ---------- Token ---------- */

export const C = {
  green: '#123F33', // tinta utama, tombol utama, bidang splash
  green2: '#1E5A49', // hijau saat ditekan
  mint: '#EEF3EF', // permukaan (kartu, bidang isian) — satu langkah nada dari dasar
  mint2: '#DCE7DF', // permukaan yang lebih tegas (chip aktif ringan, track)
  orange: '#B5452B', // aksen: pin P, status yang perlu tindakan
  orangeSoft: '#F6E4DE',
  ink: '#10241D', // teks utama
  muted: '#52625B', // teks sekunder
  faint: '#8A9992',
  bg: '#FFFFFF', // dasar layar
  danger: '#A12B1F',
  dangerSoft: '#FBE9E6',
};

export const F = {
  regular: 'DMSans_400Regular',
  medium: 'DMSans_500Medium',
  semibold: 'DMSans_600SemiBold',
  bold: 'DMSans_700Bold',
  black: 'DMSans_800ExtraBold',
};

export type IconName = ComponentProps<typeof Ionicons>['name'];

/* ---------- Kerangka layar ---------- */

export function TopBar(props: { back?: boolean; right?: ReactNode; step?: { now: number; total: number } }) {
  const { back = true, right, step } = props;
  return (
    <View style={s.topbar}>
      {back ? (
        <Pressable
          // Tidak ada layar sebelumnya (mis. setelah logout): kembali ke awal, yang mengarah ke Masuk atau Alamat.
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel="Kembali"
          style={({ pressed }) => [s.backBtn, pressed && { backgroundColor: C.mint2 }]}
        >
          <Ionicons name="chevron-back" size={22} color={C.green} />
        </Pressable>
      ) : (
        <Text style={s.brand}>tiba.</Text>
      )}
      {step ? <Steps now={step.now} total={step.total} /> : null}
      <View style={{ minWidth: 40, alignItems: 'flex-end' }}>{right}</View>
    </View>
  );
}

/** Kemajuan wizard: ruas terisi, bukan angka "1 / 3". */
function Steps({ now, total }: { now: number; total: number }) {
  return (
    <View
      style={{ flexDirection: 'row', gap: 6, flex: 1, marginHorizontal: 16 }}
      accessibilityLabel={`Langkah ${now} dari ${total}`}
    >
      {Array.from({ length: total }).map((_, i) => (
        <View
          key={i}
          style={{ flex: 1, height: 6, borderRadius: 3, backgroundColor: i < now ? C.green : C.mint2 }}
        />
      ))}
    </View>
  );
}

export function Screen(props: {
  title: string;
  subtitle?: string;
  back?: boolean;
  right?: ReactNode;
  step?: { now: number; total: number };
  children: ReactNode;
  footer?: ReactNode;
  scroll?: boolean;
  edgesBottom?: boolean;
}) {
  const { title, subtitle, back, right, step, children, footer, scroll = true, edgesBottom = true } = props;
  const head = (
    <>
      <Text style={s.title} accessibilityRole="header">
        {title}
      </Text>
      {subtitle ? <Text style={s.subtitle}>{subtitle}</Text> : null}
    </>
  );
  return (
    <SafeAreaView style={s.safe} edges={edgesBottom ? ['top', 'bottom'] : ['top']}>
      <TopBar back={back} right={right} step={step} />
      {scroll ? (
        <ScrollView style={s.body} contentContainerStyle={s.bodyContent} keyboardShouldPersistTaps="handled">
          {head}
          {children}
        </ScrollView>
      ) : (
        <View style={[s.body, { paddingHorizontal: 20 }]}>
          {head}
          {children}
        </View>
      )}
      {footer ? <View style={s.footer}>{footer}</View> : null}
    </SafeAreaView>
  );
}

/* ---------- Kontrol ---------- */

export function Button(props: {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  icon?: IconName;
  disabled?: boolean;
  loading?: boolean;
  small?: boolean;
}) {
  const { label, onPress, variant = 'primary', icon, disabled, loading, small } = props;
  const look = {
    primary: { bg: C.green, bgP: C.green2, fg: '#FFFFFF' },
    secondary: { bg: C.mint, bgP: C.mint2, fg: C.green },
    danger: { bg: C.dangerSoft, bgP: '#F5D5CF', fg: C.danger },
    ghost: { bg: 'transparent', bgP: C.mint, fg: C.green },
  }[variant];
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled, busy: !!loading }}
      style={({ pressed }) => [
        s.btn,
        small && s.btnSmall,
        { backgroundColor: pressed ? look.bgP : look.bg, opacity: disabled ? 0.4 : 1 },
        pressed && { transform: [{ scale: 0.98 }] },
      ]}
    >
      {loading ? (
        <ActivityIndicator color={look.fg} />
      ) : (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          {icon ? <Ionicons name={icon} size={small ? 16 : 19} color={look.fg} /> : null}
          <Text style={[small ? s.btnTextSmall : s.btnText, { color: look.fg }]}>{label}</Text>
        </View>
      )}
    </Pressable>
  );
}

export function IconButton(props: {
  icon: IconName;
  label: string;
  onPress: () => void;
  active?: boolean;
  text?: string;
}) {
  return (
    <Pressable
      onPress={props.onPress}
      accessibilityRole="button"
      accessibilityLabel={props.label}
      accessibilityState={{ selected: !!props.active }}
      style={({ pressed }) => [
        s.iconBtn,
        props.active && { backgroundColor: C.green },
        pressed && { transform: [{ scale: 0.94 }] },
      ]}
    >
      {props.text ? (
        <Text style={{ fontFamily: F.black, fontSize: 15, color: props.active ? '#fff' : C.green }}>{props.text}</Text>
      ) : (
        <Ionicons name={props.icon} size={21} color={props.active ? '#fff' : C.green} />
      )}
    </Pressable>
  );
}

export function Field(props: TextInputProps & { label: string; hint?: string }) {
  const { label, hint, style, ...rest } = props;
  return (
    <View style={{ marginTop: 18 }}>
      <Text style={s.fieldLabel}>{label}</Text>
      <TextInput
        placeholderTextColor={C.faint}
        style={[s.input, style]}
        accessibilityLabel={label}
        accessibilityHint={hint}
        {...rest}
      />
      {hint ? <Text style={s.hint}>{hint}</Text> : null}
    </View>
  );
}

export function Chip(props: { label: string; active: boolean; onPress: () => void; icon?: IconName }) {
  return (
    <Pressable
      onPress={props.onPress}
      accessibilityRole="radio"
      accessibilityState={{ selected: props.active }}
      style={({ pressed }) => [
        s.chip,
        props.active ? { backgroundColor: C.green } : null,
        pressed && { transform: [{ scale: 0.97 }] },
      ]}
    >
      {props.icon ? <Ionicons name={props.icon} size={16} color={props.active ? '#fff' : C.green} /> : null}
      <Text style={[s.chipText, props.active ? { color: '#fff' } : null]}>{props.label}</Text>
    </Pressable>
  );
}

/** Status kecil: titik bulat berwarna + kalimat. */
export function Status(props: { ok: boolean; text: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 10 }}>
      <View style={{ width: 9, height: 9, borderRadius: 5, backgroundColor: props.ok ? C.green : C.orange }} />
      <Text style={{ fontFamily: F.semibold, fontSize: 14, color: props.ok ? C.green : C.orange }}>{props.text}</Text>
    </View>
  );
}

export function Section(props: { title: string; children: ReactNode; right?: ReactNode }) {
  return (
    <View style={{ marginTop: 28 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <Text style={s.h2} accessibilityRole="header">
          {props.title}
        </Text>
        {props.right}
      </View>
      {props.children}
    </View>
  );
}

export function Loading() {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: C.bg }}>
      <ActivityIndicator color={C.green} size="large" />
    </View>
  );
}

/* ---------- Gaya bersama ---------- */

export const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  topbar: {
    height: 56,
    paddingHorizontal: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  brand: { fontFamily: F.black, fontSize: 28, color: C.green, letterSpacing: -0.8, paddingLeft: 4 },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: C.mint,
  },
  body: { flex: 1 },
  bodyContent: { paddingHorizontal: 20, paddingBottom: 32 },
  title: { fontFamily: F.black, fontSize: 34, lineHeight: 38, color: C.green, letterSpacing: -1, marginTop: 8 },
  subtitle: { fontFamily: F.regular, fontSize: 16, lineHeight: 23, color: C.muted, marginTop: 6, marginBottom: 6 },
  h2: { fontFamily: F.bold, fontSize: 19, color: C.ink, letterSpacing: -0.3 },
  body16: { fontFamily: F.regular, fontSize: 16, lineHeight: 24, color: C.ink, marginTop: 6 },
  meta: { fontFamily: F.regular, fontSize: 14, lineHeight: 20, color: C.muted, marginTop: 3 },
  hint: { fontFamily: F.regular, fontSize: 13, lineHeight: 18, color: C.muted, marginTop: 6 },
  footer: { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 14, gap: 10, backgroundColor: C.bg },
  btn: {
    minHeight: 54,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 22,
  },
  btnSmall: { minHeight: 40, paddingHorizontal: 16 },
  btnText: { fontFamily: F.bold, fontSize: 16 },
  btnTextSmall: { fontFamily: F.bold, fontSize: 14 },
  iconBtn: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3, // mengambang di atas peta: satu-satunya tempat bayangan dipakai
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },
  fieldLabel: { fontFamily: F.semibold, fontSize: 14, color: C.ink, marginBottom: 8 },
  input: {
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    fontFamily: F.regular,
    color: C.ink,
    backgroundColor: C.mint,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: C.mint,
  },
  chipText: { fontFamily: F.semibold, fontSize: 14, color: C.green },
  card: { borderRadius: 22, padding: 18, marginTop: 12, backgroundColor: C.mint },
  cardTitle: { fontFamily: F.bold, fontSize: 21, color: C.ink, letterSpacing: -0.4 },
});
