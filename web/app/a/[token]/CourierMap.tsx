'use client';

import 'leaflet/dist/leaflet.css';
import type { Map as LMap, Marker, Polyline, TileLayer } from 'leaflet';
import { ReactNode, useEffect, useRef, useState } from 'react';

type Props = { lat: number; lng: number; label: string; children?: ReactNode };

const STREET = {
  url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  maxNativeZoom: 19,
};
const SAT = {
  url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
  attribution: 'Citra &copy; Esri, Maxar, Earthstar Geographics',
  maxNativeZoom: 19,
};

const ARAH = ['utara', 'timur laut', 'timur', 'tenggara', 'selatan', 'barat daya', 'barat', 'barat laut'];

function haversine(aLat: number, aLng: number, bLat: number, bLng: number) {
  const R = 6371008.8;
  const r = (d: number) => (d * Math.PI) / 180;
  const h =
    Math.sin(r(bLat - aLat) / 2) ** 2 + Math.cos(r(aLat)) * Math.cos(r(bLat)) * Math.sin(r(bLng - aLng) / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

function bearing(aLat: number, aLng: number, bLat: number, bLng: number) {
  const r = (d: number) => (d * Math.PI) / 180;
  const y = Math.sin(r(bLng - aLng)) * Math.cos(r(bLat));
  const x = Math.cos(r(aLat)) * Math.sin(r(bLat)) - Math.sin(r(aLat)) * Math.cos(r(bLat)) * Math.cos(r(bLng - aLng));
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
}

function fmtDist(m: number) {
  if (m < 1000) return `${Math.round(m / 5) * 5} m`;
  return `${(m / 1000).toFixed(1).replace('.', ',')} km`;
}

/** Peta gerbang + "Seberapa jauh saya?": jarak dan arah dari posisi kurir ke titik P. */
export function CourierMap({ lat, lng, label, children }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<LMap | null>(null);
  const layer = useRef<TileLayer | null>(null);
  const me = useRef<Marker | null>(null);
  const line = useRef<Polyline | null>(null);
  const L = useRef<typeof import('leaflet') | null>(null);
  const [sat, setSat] = useState(false);
  const [state, setState] = useState<'idle' | 'asking' | 'done' | 'denied' | 'unsupported'>('idle');
  const [result, setResult] = useState<{ dist: number; dir: string; acc: number } | null>(null);

  useEffect(() => {
    let off = false;
    import('leaflet').then((mod) => {
      if (off || !box.current || map.current) return;
      const Lf = mod.default ?? mod;
      L.current = Lf;
      const m = Lf.map(box.current, { zoomControl: false, attributionControl: true, scrollWheelZoom: false }).setView([lat, lng], 18);
      Lf.control.zoom({ position: 'bottomright' }).addTo(m);
      layer.current = Lf.tileLayer(STREET.url, { attribution: STREET.attribution, maxNativeZoom: STREET.maxNativeZoom, maxZoom: 20 }).addTo(m);
      const pin = Lf.divIcon({ className: 'pin-p', html: '<span>P</span>', iconSize: [44, 44], iconAnchor: [22, 22] });
      Lf.marker([lat, lng], { icon: pin, title: `Gerbang ${label}`, keyboard: false }).addTo(m);
      Lf.circle([lat, lng], { radius: 14, color: '#B5452B', weight: 0, fillOpacity: 0.16 }).addTo(m);
      map.current = m;
    });
    return () => {
      off = true;
      map.current?.remove();
      map.current = null;
    };
  }, [lat, lng, label]);

  useEffect(() => {
    const Lf = L.current;
    if (!Lf || !map.current || !layer.current) return;
    map.current.removeLayer(layer.current);
    const src = sat ? SAT : STREET;
    layer.current = Lf.tileLayer(src.url, { attribution: src.attribution, maxNativeZoom: src.maxNativeZoom, maxZoom: 20 }).addTo(map.current);
  }, [sat]);

  function locate() {
    if (!('geolocation' in navigator)) {
      setState('unsupported');
      return;
    }
    setState('asking');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude: a, longitude: b, accuracy } = pos.coords;
        const dist = haversine(a, b, lat, lng);
        const dir = ARAH[Math.round(bearing(a, b, lat, lng) / 45) % 8];
        setResult({ dist, dir, acc: accuracy });
        setState('done');
        const Lf = L.current;
        if (Lf && map.current) {
          me.current?.remove();
          line.current?.remove();
          const icon = Lf.divIcon({ className: 'pin-me', html: '<span></span>', iconSize: [22, 22], iconAnchor: [11, 11] });
          me.current = Lf.marker([a, b], { icon, title: 'Posisimu' }).addTo(map.current);
          line.current = Lf.polyline(
            [
              [a, b],
              [lat, lng],
            ],
            { color: '#123F33', weight: 4, dashArray: '8 10' },
          ).addTo(map.current);
          map.current.fitBounds(line.current.getBounds(), { padding: [48, 48], maxZoom: 18 });
        }
      },
      () => setState('denied'),
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 10000 },
    );
  }

  return (
    <div className="map-block">
      <div className="map" ref={box} role="img" aria-label={`Peta lokasi gerbang ${label}`} />
      <div className="map-tools">
        <button type="button" className="chip" aria-pressed={sat} onClick={() => setSat((v) => !v)}>
          {sat ? 'Peta jalan' : 'Satelit'}
        </button>
      </div>

      <div className="live" aria-live="polite">
        {state === 'done' && result ? (
          <p className="live-result">
            <strong>{fmtDist(result.dist)}</strong> ke gerbang, arah {result.dir}.
            {result.acc > 50 ? <span className="live-note"> Sinyal GPS lemah, perkiraan bisa meleset {Math.round(result.acc)} m.</span> : null}
          </p>
        ) : state === 'denied' ? (
          <p className="live-note">Lokasi tidak diizinkan. Tombol navigasi di bawah tetap mengarah ke gerbang.</p>
        ) : state === 'unsupported' ? (
          <p className="live-note">Browser ini tidak bisa membaca lokasi.</p>
        ) : null}
        <div className="live-actions">
          <button type="button" className="btn btn-quiet" onClick={locate} disabled={state === 'asking'}>
            {state === 'asking' ? 'Membaca lokasi…' : state === 'done' ? 'Perbarui jarak' : 'Seberapa jauh saya?'}
          </button>
          {children}
        </div>
      </div>
    </div>
  );
}
