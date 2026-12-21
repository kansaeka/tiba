import { useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import MapView, { Circle, MapPressEvent, Marker, Polyline } from 'react-native-maps';
import type { LatLng } from '@/lib/location';
import { haversineMeters } from '@/lib/location';
import { Pin } from './RouteSketch';
import { C, Chip, F, IconButton } from './ui';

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
  const [satellite, setSatellite] = useState(false);
  const map = useRef<MapView>(null);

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
      <View style={st.modes} accessibilityRole="radiogroup">
        <Chip label="Bangunan" active={mode === 'building'} onPress={() => setMode('building')} />
        <Chip label="Pintu masuk" active={mode === 'entrance'} onPress={() => setMode('entrance')} />
      </View>
      <Text style={st.hint}>
        {mode === 'building' ? 'Ketuk peta di atas bangunan.' : 'Ketuk peta di depan gerbang, atau geser pin P.'}
      </Text>

      <View style={st.mapWrap}>
        <MapView
          ref={map}
          style={StyleSheet.absoluteFill}
          initialRegion={{
            latitude: center.lat,
            longitude: center.lng,
            latitudeDelta: 0.0022,
            longitudeDelta: 0.0022,
          }}
          mapType={satellite ? 'hybrid' : 'standard'}
          onPress={handlePress}
          showsUserLocation
          showsMyLocationButton={false}
          showsBuildings
          toolbarEnabled={false}
        >
          {accuracy && value.building ? (
            <Circle
              center={toLL(value.building)}
              radius={accuracy}
              strokeColor="rgba(18,63,51,0.35)"
              fillColor="rgba(18,63,51,0.08)"
            />
          ) : null}

          {value.building && value.entrance ? (
            <Polyline
              coordinates={[toLL(value.building), toLL(value.entrance)]}
              strokeColor={C.orange}
              strokeWidth={3}
              lineDashPattern={[8, 8]}
            />
          ) : null}

          {value.building ? (
            <Marker coordinate={toLL(value.building)} anchor={{ x: 0.5, y: 0.5 }}>
              <Pin kind="B" />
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
              <Pin kind="P" size={34} />
            </Marker>
          ) : null}
        </MapView>
        <View style={st.mapCtl}>
          <IconButton
            icon={satellite ? 'map' : 'earth'}
            label={satellite ? 'Tampilkan peta jalan' : 'Tampilkan citra satelit'}
            active={satellite}
            onPress={() => setSatellite((v) => !v)}
          />
        </View>
      </View>

      <View style={st.legend}>
        <View style={st.legendItem}>
          <Pin kind="B" size={20} />
          <Text style={st.legendText}>Bangunan</Text>
        </View>
        <View style={st.legendItem}>
          <Pin kind="P" size={20} />
          <Text style={st.legendText}>Pintu masuk</Text>
        </View>
        {distance !== null ? <Text style={[st.legendText, { marginLeft: 'auto' }]}>{distance} m</Text> : null}
      </View>
    </View>
  );
}

const st = StyleSheet.create({
  modes: { flexDirection: 'row', gap: 8, marginTop: 14 },
  hint: { fontFamily: F.regular, fontSize: 14, color: C.muted, marginTop: 10 },
  mapWrap: { height: 360, borderRadius: 24, overflow: 'hidden', marginTop: 12, backgroundColor: C.mint },
  mapCtl: { position: 'absolute', right: 12, top: 12 },
  legend: { flexDirection: 'row', alignItems: 'center', gap: 16, marginTop: 12 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendText: { fontFamily: F.semibold, fontSize: 14, color: C.ink },
});
