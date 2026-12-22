import { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { C, F } from './ui';

/**
 * Splash di dalam aplikasi: bidang hijau tua, jalan, pin P jatuh ke gerbang, lalu wordmark.
 * Warna dasarnya sama dengan splash native, jadi peralihannya tidak berkedip.
 * onDone dipanggil setelah animasi keluar selesai.
 */
export function Splash({ ready, onDone }: { ready: boolean; onDone: () => void }) {
  const drop = useRef(new Animated.Value(0)).current;
  const road = useRef(new Animated.Value(0)).current;
  const word = useRef(new Animated.Value(0)).current;
  const out = useRef(new Animated.Value(1)).current;
  const introDone = useRef(false);
  const left = useRef(false);
  // Simpan nilai `ready` terbaru di ref: callback animasi dibuat saat mount dan
  // tidak akan melihat perubahan props tanpa ini.
  const readyRef = useRef(ready);
  readyRef.current = ready;

  function leave() {
    if (left.current) return;
    left.current = true;
    Animated.timing(out, { toValue: 0, duration: 320, easing: Easing.in(Easing.quad), useNativeDriver: true }).start(() =>
      onDone(),
    );
  }

  useEffect(() => {
    Animated.sequence([
      Animated.timing(road, { toValue: 1, duration: 420, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.spring(drop, { toValue: 1, friction: 5, tension: 90, useNativeDriver: true }),
      Animated.timing(word, { toValue: 1, duration: 380, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.delay(450),
    ]).start(() => {
      introDone.current = true;
      if (readyRef.current) leave();
    });
    // Pengaman: apa pun yang terjadi, splash tidak boleh menahan aplikasi lebih dari 5 detik.
    const t = setTimeout(leave, 5000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (ready && introDone.current) leave();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  const pinY = drop.interpolate({ inputRange: [0, 1], outputRange: [-260, 0] });
  const wordY = word.interpolate({ inputRange: [0, 1], outputRange: [24, 0] });

  return (
    <Animated.View style={[StyleSheet.absoluteFill, st.field, { opacity: out }]} pointerEvents="none">
      <View style={st.stage}>
        <Animated.View style={[st.road, { transform: [{ scaleX: road }] }]} />
        <Animated.View style={[st.alley, { opacity: road }]} />
        <Animated.View style={[st.pin, { transform: [{ translateY: pinY }] }]}>
          <Text style={st.pinText}>P</Text>
        </Animated.View>
      </View>
      <Animated.View style={{ opacity: word, transform: [{ translateY: wordY }] }}>
        <Text style={st.word}>tiba.</Text>
        <Text style={st.tag}>Temukan jalan antarmu,{'\n'}tiba tepat waktu.</Text>
      </Animated.View>
    </Animated.View>
  );
}

const st = StyleSheet.create({
  field: { backgroundColor: C.green, justifyContent: 'flex-end', paddingHorizontal: 28, paddingBottom: 96, zIndex: 100 },
  stage: { height: 220, marginBottom: 36 },
  road: {
    position: 'absolute',
    left: -28,
    right: -28,
    top: 110,
    height: 22,
    backgroundColor: 'rgba(255,255,255,0.14)',
  },
  alley: {
    position: 'absolute',
    left: 120,
    width: 18,
    top: 110,
    bottom: -40,
    backgroundColor: 'rgba(255,255,255,0.14)',
  },
  pin: {
    position: 'absolute',
    left: 107,
    top: 150,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: C.orange,
    borderWidth: 3,
    borderColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pinText: { color: '#fff', fontFamily: F.black, fontSize: 19 },
  word: { fontFamily: F.black, fontSize: 76, lineHeight: 80, color: '#FFFFFF', letterSpacing: -3 },
  tag: { fontFamily: F.medium, fontSize: 19, lineHeight: 26, color: '#BFD6CB', marginTop: 10 },
});
