'use client';

import { useState } from 'react';

export function CopyCoords({ lat, lng }: { lat: number; lng: number }) {
  const [done, setDone] = useState(false);
  const text = `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
  return (
    <button
      type="button"
      className="btn btn-soft"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setDone(true);
          setTimeout(() => setDone(false), 2200);
        } catch {
          window.prompt('Salin koordinat gerbang:', text);
        }
      }}
    >
      {done ? 'Koordinat tersalin' : 'Salin koordinat'}
    </button>
  );
}
