-- Guest ordering. Guests never touch the orders tables directly; these two
-- functions are the only way in, and they do their own checks.

-- Places one order per vendor in the cart, all or nothing.
--
-- p_items: [{"menu_item_id": "<uuid>", "quantity": 2}, ...]
-- Returns: [{"id": "<uuid>", "order_number": 24, "vendor_id": "<uuid>"}, ...]
--
-- Errors are raised with a short code as the message (and sometimes a name in
-- DETAIL) so the app can show a friendly explanation:
--   invalid_name, invalid_phone, empty_cart, invalid_item, event_not_found,
--   sold_out, vendor_paused, too_many_open_orders
create function public.place_orders(
  p_event_id   uuid,
  p_guest_name text,
  p_phone      text,
  p_items      jsonb
) returns jsonb
  language plpgsql security definer set search_path = ''
as $$
declare
  v_name    text := btrim(p_guest_name);
  v_bad     text;
  v_vendors integer;
  v_open    integer;
  v_vendor  record;
  v_number  integer;
  v_id      uuid;
  v_result  jsonb := '[]'::jsonb;
begin
  if v_name is null or length(v_name) not between 1 and 40 then
    raise exception using message = 'invalid_name';
  end if;
  if p_phone is null or p_phone !~ '^\+[1-9][0-9]{7,14}$' then
    raise exception using message = 'invalid_phone';
  end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array'
     or jsonb_array_length(p_items) not between 1 and 50 then
    raise exception using message = 'empty_cart';
  end if;

  -- Locking the event row makes orders for one event take turns, so order
  -- numbers and the open-order limit can't race.
  perform 1 from public.events where id = p_event_id for update;
  if not found then
    raise exception using message = 'event_not_found';
  end if;

  -- Merge repeated lines for the same item, then check each one.
  create temporary table pg_temp.cart on commit drop as
    select r.menu_item_id, sum(r.quantity)::integer as quantity
    from jsonb_to_recordset(p_items) as r (menu_item_id uuid, quantity integer)
    group by r.menu_item_id;

  if exists (
    select 1 from pg_temp.cart c
    left join public.menu_items m on m.id = c.menu_item_id
    left join public.vendors v on v.id = m.vendor_id and v.event_id = p_event_id
    where c.menu_item_id is null or c.quantity is null
       or c.quantity not between 1 and 20 or v.id is null
  ) then
    raise exception using message = 'invalid_item';
  end if;

  select m.name into v_bad
  from pg_temp.cart c join public.menu_items m on m.id = c.menu_item_id
  where m.is_sold_out limit 1;
  if v_bad is not null then
    raise exception using message = 'sold_out', detail = v_bad;
  end if;

  select v.name into v_bad
  from pg_temp.cart c
  join public.menu_items m on m.id = c.menu_item_id
  join public.vendors v on v.id = m.vendor_id
  where v.is_paused limit 1;
  if v_bad is not null then
    raise exception using message = 'vendor_paused', detail = v_bad;
  end if;

  -- No-show protection: at most 2 open orders per phone number per event,
  -- counting the ones about to be placed.
  select count(distinct m.vendor_id) into v_vendors
  from pg_temp.cart c join public.menu_items m on m.id = c.menu_item_id;

  select count(*) into v_open
  from public.orders o
  where o.event_id = p_event_id and o.phone = p_phone
    and o.status in ('placed', 'ready');

  if v_open + v_vendors > 2 then
    raise exception using message = 'too_many_open_orders', detail = v_open::text;
  end if;

  for v_vendor in
    select distinct v.id, v.sort_order
    from pg_temp.cart c
    join public.menu_items m on m.id = c.menu_item_id
    join public.vendors v on v.id = m.vendor_id
    order by v.sort_order, v.id
  loop
    update public.events set next_order_number = next_order_number + 1
    where id = p_event_id
    returning next_order_number - 1 into v_number;

    insert into public.orders (event_id, vendor_id, order_number, guest_name, phone, total_cents)
    values (p_event_id, v_vendor.id, v_number, v_name, p_phone, 0)
    returning id into v_id;

    insert into public.order_items (order_id, menu_item_id, name, price_cents, quantity)
    select v_id, m.id, m.name, m.price_cents, c.quantity
    from pg_temp.cart c join public.menu_items m on m.id = c.menu_item_id
    where m.vendor_id = v_vendor.id
    order by m.sort_order;

    update public.orders
    set total_cents = (
      select sum(i.price_cents * i.quantity) from public.order_items i where i.order_id = v_id
    )
    where id = v_id;

    v_result := v_result || jsonb_build_object(
      'id', v_id, 'order_number', v_number, 'vendor_id', v_vendor.id
    );
  end loop;

  return v_result;
end;
$$;

-- What a guest sees about their order. The order ID is a long random value
-- that only the guest's phone knows, so knowing it is the permission. The
-- phone number is never returned.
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
    'vendor',       jsonb_build_object('name', v.name, 'slug', v.slug),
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
  where o.id = p_order_id;
$$;

revoke execute on function public.place_orders(uuid, text, text, jsonb) from public;
revoke execute on function public.get_guest_order(uuid) from public;
grant execute on function public.place_orders(uuid, text, text, jsonb) to anon, authenticated;
grant execute on function public.get_guest_order(uuid) to anon, authenticated;
