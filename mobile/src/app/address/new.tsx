import * as Crypto from 'expo-crypto';
import { Redirect } from 'expo-router';
import { useState } from 'react';

/** Buat ID alamat di HP, lalu masuk ke langkah 1. Baris DB baru dibuat saat titik disimpan. */
export default function NewAddress() {
  const [id] = useState(() => Crypto.randomUUID());
  return <Redirect href={{ pathname: '/address/[id]/point', params: { id, isNew: '1' } }} />;
}
