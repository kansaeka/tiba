export type EntranceSource = 'gps' | 'manual';
export type CarAccess = 'enter' | 'stop_main_road' | 'none';

export type Address = {
  id: string;
  owner_id: string;
  label: string;
  address_text: string | null;
  building_lat: number;
  building_lng: number;
  entrance_lat: number | null;
  entrance_lng: number | null;
  entrance_source: EntranceSource | null;
  gps_accuracy_m: number | null;
  motor_access: boolean;
  car_access: CarAccess;
  access_note: string | null;
  created_at: string;
  updated_at: string;
};

export type Landmark = {
  id: string;
  address_id: string;
  storage_path: string;
  caption: string | null;
  created_at: string;
};

export type ShareLink = {
  id: string;
  address_id: string;
  expires_at: string;
  revoked_at: string | null;
  created_at: string;
};

export const CAR_ACCESS_LABEL: Record<CarAccess, string> = {
  enter: 'Mobil bisa masuk',
  stop_main_road: 'Mobil berhenti di jalan utama',
  none: 'Mobil tidak bisa mendekat',
};
