import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import MapView, { Circle, MapPressEvent, Marker, Polyline } from 'react-native-maps';
import type { LatLng } from '@/lib/location';
import { haversineMeters } from '@/lib/location';
import { C, Chip } from './ui';

type Mode = 'building' | 'entrance';

export type PickerValue = { building: LatLng | null; entrance: LatLng | null };

/**
 * Peta dua titik: B (bangunan) dan P (pintu masuk).
 * Ketuk peta untuk menaruh titik sesuai mode aktif; pin P juga bisa digeser.
 * onEntranceManual dipanggil setiap kali P dipindah tangan.
 */
export function EntrancePicker(props: {
  center: LatLng;
  value: PickerValue;
  accuracy: number | null;
  onChange: (next: PickerValue) => void;
  onEntranceManual: () => void;
}) {
  const { center, value, accuracy, onChange, onEntranceManual } = props;
  const [mode, setMode] = useState<Mode>(value.building ? 'entrance' : 'building');

  const toLL = (p: LatLng) => ({ latitude: p.lat, longitude: p.lng });

  function handlePress(e: MapPressEvent) {
    const { latitude, longitude } = e.nativeEvent.coordinate;
    const p = { lat: latitude, lng: longitude };
    if (mode === 'building') {
      onChange({ ...value, building: p });
      if (!value.entrance) setMode('entrance');
    } else {
      onChange({ ...value, entrance: p });
      onEntranceManual();
    }
  }

  const distance =
    value.building && value.entrance ? Math.round(haversineMeters(value.building, value.entrance)) : null;

  return (
    <View>
      <View style={st.modes}>
        <Chip label="B  Bangunan" active={mode === 'building'} onPress={() => setMode('building')} />
        <Chip label="P  Pintu masuk" active={mode === 'entrance'} onPress={() => setMode('entrance')} />
      </View>
      <Text style={st.hint}>
        {mode === 'building'
          ? 'Ketuk peta di atas bangunan.'
          : 'Ketuk peta di pintu masuk, atau geser pin P.'}
      </Text>

      <View style={st.mapWrap}>
        <MapView
          style={StyleSheet.absoluteFill}
          initialRegion={{
            latitude: center.lat,
            longitude: center.lng,
            latitudeDelta: 0.0025,
            longitudeDelta: 0.0025,
          }}
          onPress={handlePress}
          showsUserLocation
          showsMyLocationButton
          toolbarEnabled={false}
        >
          {accuracy && value.building ? (
            <Circle
              center={toLL(value.building)}
              radius={accuracy}
              strokeColor="rgba(18,63,51,0.4)"
              fillColor="rgba(18,63,51,0.08)"
            />
          ) : null}

          {value.building && value.entrance ? (
            <Polyline
              coordinates={[toLL(value.building), toLL(value.entrance)]}
              strokeColor={C.orange}
              strokeWidth={2}
              lineDashPattern={[6, 6]}
            />
          ) : null}

          {value.building ? (
            <Marker coordinate={toLL(value.building)} anchor={{ x: 0.5, y: 0.5 }}>
              <View style={[st.pin, st.pinB]}>
                <Text style={st.pinText}>B</Text>
              </View>
            </Marker>
          ) : null}

          {value.entrance ? (
            <Marker
              coordinate={toLL(value.entrance)}
              anchor={{ x: 0.5, y: 0.5 }}
              draggable
              onDragEnd={(e) => {
                const { latitude, longitude } = e.nativeEvent.coordinate;
                onChange({ ...value, entrance: { lat: latitude, lng: longitude } });
                onEntranceManual();
              }}
            >
              <View style={[st.pin, st.pinP]}>
                <Text style={st.pinText}>P</Text>
              </View>
            </Marker>
          ) : null}
        </MapView>
      </View>

      <View style={st.legend}>
        <Text style={st.legendText}>B Bangunan    P Pintu masuk</Text>
        {distance !== null ? <Text style={st.legendText}>B–P ± {distance} m</Text> : null}
      </View>
    </View>
  );
}

const st = StyleSheet.create({
  modes: { flexDirection: 'row', gap: 8, marginTop: 4 },
  hint: { fontSize: 13, color: C.muted, marginTop: 8 },
  mapWrap: { height: 340, borderRadius: 14, overflow: 'hidden', marginTop: 10, backgroundColor: '#DDE7E0' },
  pin: {
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#fff',
  },
  pinB: { backgroundColor: C.green, borderRadius: 7 },
  pinP: { backgroundColor: C.orange, borderRadius: 15 },
  pinText: { color: '#fff', fontWeight: '800', fontSize: 13 },
  legend: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
  legendText: { fontSize: 13, fontWeight: '600', color: C.text },
});
