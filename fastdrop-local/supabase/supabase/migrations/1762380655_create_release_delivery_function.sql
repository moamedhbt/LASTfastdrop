-- Migration: create_release_delivery_function
-- Created at: 1762380655


-- release_delivery function
create or replace function release_delivery(p_delivery uuid)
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
  set status = 'open',
      assigned_to = null,
      assigned_at = null
  where id = p_delivery and assigned_to = v_user;

  if not found then
    raise exception 'not_assigned';
  end if;

  insert into delivery_events(actor, delivery_id, type, meta)
  values (v_user, p_delivery, 'delivery.released', '{}');
end;
$$;
;