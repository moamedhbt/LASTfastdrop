-- Migration: enable_rls_and_create_policies
-- Created at: 1762380673


-- Enable RLS
alter table profiles enable row level security;
alter table deliveries enable row level security;
alter table delivery_events enable row level security;

-- profiles: users read self; admins read all
create policy profiles_self_read on profiles
for select using (id = auth.uid() or exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'admin'));

create policy profiles_self_update on profiles
for update using (id = auth.uid());

create policy profiles_insert on profiles
for insert with check (id = auth.uid());

-- deliveries read access
create policy deliveries_read_open on deliveries
for select using (
  status = 'open'
  or created_by = auth.uid()
  or assigned_to = auth.uid()
  or exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'admin')
);

-- deliveries create (customers only)
create policy deliveries_create on deliveries
for insert with check (
  created_by = auth.uid()
  and exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'customer')
);

-- updates go through RPCs; block direct updates except admins
create policy deliveries_update_admin on deliveries
for update using (exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'admin'));

-- delivery_events: read own events
create policy delivery_events_read on delivery_events
for select using (
  actor = auth.uid() 
  or exists (select 1 from deliveries d where d.id = delivery_id and (d.created_by = auth.uid() or d.assigned_to = auth.uid()))
  or exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'admin')
);
;