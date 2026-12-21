import { Redirect } from 'expo-router';

/** Pintu masuk "/": langsung ke tab Alamat. */
export default function Index() {
  return <Redirect href="/home" />;
}
