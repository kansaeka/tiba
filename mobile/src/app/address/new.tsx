import { Redirect } from 'expo-router';
import { useState } from 'react';
import { uuid } from '@/lib/id';

/** Buat ID alamat di HP, lalu masuk ke langkah 1. Baris DB baru dibuat saat titik disimpan. */
export default function NewAddress() {
  const [id] = useState(() => uuid());
  return <Redirect href={{ pathname: '/address/[id]/point', params: { id, isNew: '1' } }} />;
}
