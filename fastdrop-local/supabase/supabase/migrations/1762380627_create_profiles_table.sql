-- Migration: create_profiles_table
-- Created at: 1762380627


-- profiles table
create table profiles (
  id uuid primary key,
  role text check (role in ('customer','rider','admin')) not null,
  display_name text not null,
  phone text,
  vehicle text check (vehicle in ('bike','scooter','car')),
  created_at timestamptz default now()
);
;