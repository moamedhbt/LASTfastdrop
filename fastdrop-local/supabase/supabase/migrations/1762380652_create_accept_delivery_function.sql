-- Migration: create_accept_delivery_function
-- Created at: 1762380652


-- accept_delivery function with 5-job limit
create or replace function accept_delivery(p_delivery uuid)
returns void
language plpgsql
security definer
as $$
declare
  v_user uuid := auth.uid();
  v_active int;
  v_status text;
begin
  if v_user is null then
    raise exception 'unauthenticated';
  end if;

  -- only riders can accept
  if (select role from profiles where id = v_user) <> 'rider' then
    raise exception 'forbidden';
  end if;

  -- cap check (max 5 active jobs)
  select count(*) into v_active
  from deliveries
  where assigned_to = v_user and status in ('assigned');

  if v_active >= 5 then
    raise exception 'limit_reached';
  end if;

  -- grab the job if still open
  update deliveries
  set status = 'assigned',
      assigned_to = v_user,
      assigned_at = now()
  where id = p_delivery and status = 'open';

  if not found then
    raise exception 'already_taken';
  end if;

  insert into delivery_events(actor, delivery_id, type, meta)
  values (v_user, p_delivery, 'delivery.assigned', '{}');
end;
$$;
;