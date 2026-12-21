import { Text, View } from 'react-native';
import { C, F } from './ui';

/**
 * Gambar kecil ide tiba.: jalan, bangunan (B) dan gerbang (P) di gang samping,
 * dengan jalur putus-putus belokan terakhir. Digambar dari View, tanpa gambar luar.
 */
export function RouteSketch(props: { inverse?: boolean; height?: number }) {
  const h = props.height ?? 170;
  const road = props.inverse ? 'rgba(255,255,255,0.16)' : C.mint2;
  const block = props.inverse ? 'rgba(255,255,255,0.08)' : C.mint;
  const dash = props.inverse ? '#F2B9A9' : C.orange;
  return (
    <View style={{ height: h, borderRadius: 22, overflow: 'hidden', backgroundColor: props.inverse ? 'transparent' : C.bg }}>
      {/* blok bangunan */}
      {[
        { l: '4%', t: '8%', w: '26%', hh: '34%' },
        { l: '34%', t: '8%', w: '30%', hh: '34%' },
        { l: '68%', t: '8%', w: '28%', hh: '34%' },
        { l: '4%', t: '64%', w: '40%', hh: '30%' },
        { l: '60%', t: '64%', w: '36%', hh: '30%' },
      ].map((b, i) => (
        <View
          key={i}
          style={{
            position: 'absolute',
            left: b.l as any,
            top: b.t as any,
            width: b.w as any,
            height: b.hh as any,
            borderRadius: 10,
            backgroundColor: block,
          }}
        />
      ))}
      {/* jalan utama dan gang */}
      <View style={{ position: 'absolute', left: 0, right: 0, top: '47%', height: 16, backgroundColor: road }} />
      <View style={{ position: 'absolute', left: '48%', width: 14, top: '47%', bottom: 0, backgroundColor: road }} />
      {/* jalur belokan terakhir */}
      {Array.from({ length: 6 }).map((_, i) => (
        <View
          key={i}
          style={{
            position: 'absolute',
            left: `${14 + i * 5.6}%` as any,
            top: '52%',
            width: 9,
            height: 3,
            borderRadius: 2,
            backgroundColor: dash,
          }}
        />
      ))}
      {[0, 1].map((i) => (
        <View
          key={`v${i}`}
          style={{
            position: 'absolute',
            left: '50.5%',
            top: `${60 + i * 9}%` as any,
            width: 3,
            height: 9,
            borderRadius: 2,
            backgroundColor: dash,
          }}
        />
      ))}
      <Pin kind="B" style={{ left: '44%', top: '15%' }} />
      <Pin kind="P" style={{ left: '53%', top: '72%' }} />
    </View>
  );
}

export function Pin({ kind, style, size = 30 }: { kind: 'B' | 'P'; style?: object; size?: number }) {
  const isP = kind === 'P';
  return (
    <View
      style={[
        {
          position: style ? 'absolute' : 'relative',
          width: size,
          height: size,
          borderRadius: isP ? size / 2 : 8,
          backgroundColor: isP ? C.orange : C.green,
          borderWidth: 2.5,
          borderColor: '#FFFFFF',
          alignItems: 'center',
          justifyContent: 'center',
        },
        style,
      ]}
    >
      <Text style={{ color: '#fff', fontFamily: F.black, fontSize: size * 0.42 }}>{kind}</Text>
    </View>
  );
}
