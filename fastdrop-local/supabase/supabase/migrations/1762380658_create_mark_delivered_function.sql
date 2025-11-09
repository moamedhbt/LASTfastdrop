-- Migration: create_mark_delivered_function
-- Created at: 1762380658


-- mark_delivered function
create or replace function mark_delivered(p_delivery uuid)
returns void
language plpgsql
security definer
as $$
declare
  v_user uuid := auth.uid();
begin
  if v_user is null then
    raise exception 'unauthenticated';
  end if;

  update deliveries
  set status = 'delivered',
      delivered_at = now()
  where id = p_delivery and assigned_to = v_user;

  if not found then
    raise exception 'not_assigned';
  end if;

  insert into delivery_events(actor, delivery_id, type, meta)
  values (v_user, p_delivery, 'delivery.delivered', '{}');
end;
$$;
;