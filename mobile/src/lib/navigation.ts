import { Linking } from 'react-native';

/** URL Google Maps yang sama dipakai aplikasi dan web kurir. */
export function mapsUrl(lat: number, lng: number): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
}

export function openNavigation(lat: number, lng: number) {
  return Linking.openURL(mapsUrl(lat, lng));
}
