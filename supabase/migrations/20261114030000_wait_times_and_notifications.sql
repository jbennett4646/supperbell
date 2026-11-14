-- Wait times, live updates for guests, and push subscriptions.

-- ---------------------------------------------------------------------------
-- Wait times: (orders ahead of you + 1) x the vendor's average prep time.
-- "Ahead" means placed orders at the same vendor that came in earlier.
-- ---------------------------------------------------------------------------

drop function public.get_guest_order(uuid);

create function public.get_guest_order(p_order_id uuid) returns jsonb
  language sql stable security definer set search_path = ''
as $$
  select jsonb_build_object(
    'id',           o.id,
    'order_number', o.order_number,
    'status',       o.status,
    'guest_name',   o.guest_name,
    'total_cents',  o.total_cents,
    'created_at',   o.created_at,
    'ready_at',     o.ready_at,
    'orders_ahead', ahead.n,
    'wait_minutes', case when o.status = 'placed' then (ahead.n + 1) * v.avg_prep_minutes end,
    'vendor',       jsonb_build_object('id', v.id, 'name', v.name, 'slug', v.slug),
    'event',        jsonb_build_object('name', e.name, 'slug', e.slug),
    'items', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'name', i.name, 'price_cents', i.price_cents, 'quantity', i.quantity
      ) order by i.name), '[]'::jsonb)
      from public.order_items i where i.order_id = o.id
    )
  )
  from public.orders o
  join public.vendors v on v.id = o.vendor_id
  join public.events e on e.id = o.event_id
  cross join lateral (
    select count(*)::integer as n
    from public.orders a
    where o.status = 'placed'
      and a.vendor_id = o.vendor_id
      and a.status = 'placed'
      and (a.created_at, a.id) < (o.created_at, o.id)
  ) ahead
  where o.id = p_order_id;
$$;

-- The wait a new order would get at each vendor, for the menu.
create function public.get_vendor_waits(p_event_id uuid)
  returns table (vendor_id uuid, wait_minutes integer)
  language sql stable security definer set search_path = ''
as $$
  select v.id,
         ((select count(*) from public.orders o
           where o.vendor_id = v.id and o.status = 'placed')::integer + 1) * v.avg_prep_minutes
  from public.vendors v
  where v.event_id = p_event_id;
$$;

revoke execute on function public.get_guest_order(uuid) from public;
revoke execute on function public.get_vendor_waits(uuid) from public;
grant execute on function public.get_guest_order(uuid) to anon, authenticated;
grant execute on function public.get_vendor_waits(uuid) to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Live updates for guests. Guests can't read the orders table, so instead of
-- the kitchen's row-by-row feed they get a bare "something changed at this
-- vendor" ping, then re-ask for their own order. The ping carries no names or
-- numbers, so anyone listening learns nothing.
-- ---------------------------------------------------------------------------

create function public.broadcast_order_change() returns trigger
  language plpgsql security definer set search_path = ''
as $$
begin
  perform realtime.send('{}'::jsonb, 'orders_changed', 'vendor:' || new.vendor_id::text, false);
  return null;
end;
$$;

create trigger orders_broadcast
  after insert or update of status on public.orders
  for each row execute function public.broadcast_order_change();

-- Average prep time changes the wait too.
create function public.broadcast_vendor_change() returns trigger
  language plpgsql security definer set search_path = ''
as $$
begin
  perform realtime.send('{}'::jsonb, 'orders_changed', 'vendor:' || new.id::text, false);
  return null;
end;
$$;

create trigger vendors_broadcast
  after update of avg_prep_minutes on public.vendors
  for each row execute function public.broadcast_vendor_change();

-- ---------------------------------------------------------------------------
-- Status changes now report what the order was before, so the app rings the
-- guest only on a real placed -> ready, not when undoing a "Picked up".
-- ---------------------------------------------------------------------------

drop function public.set_order_status(uuid, public.order_status);

create function public.set_order_status(p_order_id uuid, p_status public.order_status)
  returns public.order_status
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
    return v_current; -- A double tap, or two screens tapping at once.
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

  return v_current;
end;
$$;

revoke execute on function public.set_order_status(uuid, public.order_status) from public, anon;
grant execute on function public.set_order_status(uuid, public.order_status) to authenticated;

-- ---------------------------------------------------------------------------
-- Web Push subscriptions, one per guest phone per order. Only the server
-- (secret key) reads these.
-- ---------------------------------------------------------------------------

create table public.push_subscriptions (
  id         uuid primary key default gen_random_uuid(),
  order_id   uuid not null references public.orders (id) on delete cascade,
  endpoint   text not null check (endpoint ~ '^https://' and length(endpoint) <= 2000),
  p256dh     text not null check (length(p256dh) <= 200),
  auth       text not null check (length(auth) <= 100),
  created_at timestamptz not null default now(),
  unique (order_id, endpoint)
);

alter table public.push_subscriptions enable row level security;
revoke all on public.push_subscriptions from anon, authenticated;

create function public.save_push_subscription(
  p_order_id uuid,
  p_endpoint text,
  p_p256dh   text,
  p_auth     text
) returns void
  language plpgsql security definer set search_path = ''
as $$
begin
  if not exists (
    select 1 from public.orders where id = p_order_id and status in ('placed', 'ready')
  ) then
    raise exception using message = 'order_not_open';
  end if;

  if (select count(*) from public.push_subscriptions
      where order_id = p_order_id and endpoint <> p_endpoint) >= 5 then
    raise exception using message = 'too_many_subscriptions';
  end if;

  insert into public.push_subscriptions (order_id, endpoint, p256dh, auth)
  values (p_order_id, p_endpoint, p_p256dh, p_auth)
  on conflict (order_id, endpoint) do update
    set p256dh = excluded.p256dh, auth = excluded.auth;
end;
$$;

revoke execute on function public.save_push_subscription(uuid, text, text, text) from public;
grant execute on function public.save_push_subscription(uuid, text, text, text) to anon, authenticated;
