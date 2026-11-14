-- Kitchen screen: status changes, the pause switch, and live updates.

-- Moves an order along. The kitchen can undo a mis-tap, so each step can also
-- go back one:
--   placed    -> ready
--   ready     -> picked_up | no_show | placed (undo)
--   picked_up -> ready (undo)
--   no_show   -> ready (undo)
create function public.set_order_status(p_order_id uuid, p_status public.order_status)
  returns void
  language plpgsql security definer set search_path = ''
as $$
declare
  v_vendor_id uuid;
  v_current   public.order_status;
begin
  select vendor_id, status into v_vendor_id, v_current
  from public.orders where id = p_order_id
  for update;

  if not found or not (public.is_admin() or public.works_vendor(v_vendor_id)) then
    raise exception using message = 'not_allowed';
  end if;

  if v_current = p_status then
    return; -- A double tap, or two screens tapping at once.
  end if;

  if not (
    (v_current = 'placed'    and p_status = 'ready') or
    (v_current = 'ready'     and p_status in ('picked_up', 'no_show', 'placed')) or
    (v_current = 'picked_up' and p_status = 'ready') or
    (v_current = 'no_show'   and p_status = 'ready')
  ) then
    raise exception using message = 'invalid_transition';
  end if;

  update public.orders
  set status    = p_status,
      ready_at  = case
                    when p_status = 'placed' then null
                    when p_status = 'ready' and v_current = 'placed' then now()
                    else ready_at
                  end,
      closed_at = case when p_status in ('picked_up', 'no_show') then now() end
  where id = p_order_id;
end;
$$;

-- The kitchen's one-tap "pause ordering" switch.
create function public.set_vendor_paused(p_vendor_id uuid, p_paused boolean)
  returns void
  language plpgsql security definer set search_path = ''
as $$
begin
  if not (public.is_admin() or public.works_vendor(p_vendor_id)) then
    raise exception using message = 'not_allowed';
  end if;
  update public.vendors set is_paused = p_paused where id = p_vendor_id;
end;
$$;

revoke execute on function public.set_order_status(uuid, public.order_status) from public, anon;
revoke execute on function public.set_vendor_paused(uuid, boolean) from public, anon;
grant execute on function public.set_order_status(uuid, public.order_status) to authenticated;
grant execute on function public.set_vendor_paused(uuid, boolean) to authenticated;

-- Live updates. Supabase Realtime only sends a staff member the order changes
-- their read access allows ("Staff read orders"), so guests and other vendors'
-- kitchens never receive them.
alter publication supabase_realtime add table public.orders;
