-- tiba. schema (jalankan pertama di Supabase SQL Editor)
create extension if not exists pgcrypto with schema extensions;

create table public.addresses (
  id               uuid primary key,              -- dibuat di HP (expo-crypto)
  owner_id         uuid not null default auth.uid()
                   references auth.users(id) on delete cascade,
  label            text not null,                 -- "Kos Melati"
  address_text     text,                          -- "Pogung, Sleman"
  building_lat     double precision not null check (building_lat between -90 and 90),
  building_lng     double precision not null check (building_lng between -180 and 180),
  entrance_lat     double precision check (entrance_lat between -90 and 90),
  entrance_lng     double precision check (entrance_lng between -180 and 180),
  entrance_source  text check (entrance_source in ('gps', 'manual')),
  gps_accuracy_m   real,
  motor_access     boolean not null default true,
  car_access       text not null default 'stop_main_road'
                   check (car_access in ('enter', 'stop_main_road', 'none')),
  access_note      text,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

create table public.landmarks (
  id           uuid primary key default gen_random_uuid(),
  address_id   uuid not null references public.addresses(id) on delete cascade,
  storage_path text not null,                     -- {uid}/{address_id}/{uuid}.jpg
  caption      text,
  created_at   timestamptz not null default now()
);

create table public.share_links (
  id          uuid primary key default gen_random_uuid(),
  address_id  uuid not null references public.addresses(id) on delete cascade,
  token_hash  text not null unique,               -- sha256 hex; token asli tidak disimpan
  expires_at  timestamptz not null,
  revoked_at  timestamptz,
  created_at  timestamptz not null default now()
);

create index on public.landmarks (address_id);
create index on public.share_links (address_id);
