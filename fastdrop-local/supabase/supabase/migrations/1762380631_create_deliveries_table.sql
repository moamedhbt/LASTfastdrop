-- Migration: create_deliveries_table
-- Created at: 1762380631


-- deliveries table  
create table deliveries (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz default now(),
  created_by uuid not null,
  restaurant_name text not null,
  address text not null,
  phone text,
  food_price numeric(10,2),
  delivery_fee numeric(10,2),
  notes text,
  status text not null check (status in ('open','assigned','delivered','canceled')) default 'open',
  assigned_to uuid,
  assigned_at timestamptz,
  delivered_at timestamptz,
  canceled_at timestamptz
);

-- indexes
create index deliveries_status_idx on deliveries(status);
create index deliveries_created_by_idx on deliveries(created_by, created_at desc);
create index deliveries_assigned_to_idx on deliveries(assigned_to);
;