-- Migration: create_delivery_events_table
-- Created at: 1762380634


-- event audit log
create table delivery_events (
  id bigint generated always as identity primary key,
  ts timestamptz default now(),
  actor uuid not null,
  delivery_id uuid not null,
  type text not null check (type in (
    'delivery.created','delivery.assigned','delivery.released','delivery.delivered','delivery.canceled'
  )),
  meta jsonb
);
;