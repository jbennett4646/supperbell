-- Supper Bell core schema: events, vendors, menus, orders, and staff.
--
-- Access model
--   Guests (anon role): may read events, vendors and menus. They never read
--     or write orders directly; that happens through security-definer
--     functions added in later migrations.
--   Kitchen staff (authenticated): may read the orders for their own vendor.
--   Admins (authenticated): may manage everything.

-- ---------------------------------------------------------------------------
-- Types
-- ---------------------------------------------------------------------------

-- placed -> ready -> picked_up | no_show. "cancelled" is for orders the
-- kitchen can't fill (sold out mid-rush, etc).
create type public.order_status as enum ('placed', 'ready', 'picked_up', 'no_show', 'cancelled');

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create table public.events (
  id                uuid primary key default gen_random_uuid(),
  slug              text not null unique
                      check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name              text not null check (length(name) between 1 and 120),
  venue             text check (length(venue) <= 200),
  starts_on         date,
  ends_on           date,
  -- Order numbers count up per event, so two trucks at the same festival
  -- never both call "#24".
  next_order_number integer not null default 1 check (next_order_number > 0),
  created_at        timestamptz not null default now(),
  check (ends_on is null or starts_on is null or ends_on >= starts_on)
);

create table public.vendors (
  id               uuid primary key default gen_random_uuid(),
  event_id         uuid not null references public.events (id) on delete cascade,
  slug             text not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name             text not null check (length(name) between 1 and 120),
  description      text check (length(description) <= 500),
  avg_prep_minutes integer not null default 8 check (avg_prep_minutes between 1 and 120),
  is_paused        boolean not null default false,
  sort_order       integer not null default 0,
  created_at       timestamptz not null default now(),
  unique (event_id, slug)
);

create index vendors_event_idx on public.vendors (event_id, sort_order);

create table public.menu_items (
  id          uuid primary key default gen_random_uuid(),
  vendor_id   uuid not null references public.vendors (id) on delete cascade,
  name        text not null check (length(name) between 1 and 120),
  description text check (length(description) <= 500),
  price_cents integer not null check (price_cents between 0 and 100000),
  is_sold_out boolean not null default false,
  sort_order  integer not null default 0,
  created_at  timestamptz not null default now()
);

create index menu_items_vendor_idx on public.menu_items (vendor_id, sort_order);

create table public.orders (
  id           uuid primary key default gen_random_uuid(),
  event_id     uuid not null references public.events (id) on delete cascade,
  vendor_id    uuid not null references public.vendors (id) on delete cascade,
  order_number integer not null,
  guest_name   text not null check (length(btrim(guest_name)) between 1 and 40),
  -- Stored in E.164 form, e.g. +14045550123.
  phone        text not null check (phone ~ '^\+[1-9][0-9]{7,14}$'),
  status       public.order_status not null default 'placed',
  total_cents  integer not null check (total_cents >= 0),
  created_at   timestamptz not null default now(),
  ready_at     timestamptz,
  closed_at    timestamptz,
  unique (event_id, order_number)
);

-- Kitchen screen: one vendor's open orders, oldest first.
create index orders_vendor_open_idx on public.orders (vendor_id, created_at)
  where status in ('placed', 'ready');
-- No-show protection: open orders per phone number per event.
create index orders_event_phone_open_idx on public.orders (event_id, phone)
  where status in ('placed', 'ready');

create table public.order_items (
  id           uuid primary key default gen_random_uuid(),
  order_id     uuid not null references public.orders (id) on delete cascade,
  -- Kept when a menu item is later deleted; name and price are copied so the
  -- order still reads correctly.
  menu_item_id uuid references public.menu_items (id) on delete set null,
  name         text not null,
  price_cents  integer not null check (price_cents >= 0),
  quantity     integer not null check (quantity between 1 and 20)
);

create index order_items_order_idx on public.order_items (order_id);

-- People who set up events, vendors and menus.
create table public.admins (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

-- Kitchen logins. One account can work one or more vendors.
create table public.kitchen_staff (
  user_id    uuid not null references auth.users (id) on delete cascade,
  vendor_id  uuid not null references public.vendors (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, vendor_id)
);

create index kitchen_staff_vendor_idx on public.kitchen_staff (vendor_id);

-- ---------------------------------------------------------------------------
-- Access helpers
-- ---------------------------------------------------------------------------

-- security definer so policies can check these tables without granting
-- read access to them.
create function public.is_admin() returns boolean
  language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()));
$$;

create function public.works_vendor(p_vendor_id uuid) returns boolean
  language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.kitchen_staff
    where user_id = (select auth.uid()) and vendor_id = p_vendor_id
  );
$$;

revoke execute on function public.is_admin() from public, anon;
revoke execute on function public.works_vendor(uuid) from public, anon;
grant execute on function public.is_admin() to authenticated;
grant execute on function public.works_vendor(uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- Row level security
-- ---------------------------------------------------------------------------

alter table public.events        enable row level security;
alter table public.vendors       enable row level security;
alter table public.menu_items    enable row level security;
alter table public.orders        enable row level security;
alter table public.order_items   enable row level security;
alter table public.admins        enable row level security;
alter table public.kitchen_staff enable row level security;

-- Menus are public: anyone with the QR code can see them.
create policy "Anyone can read events" on public.events
  for select to anon, authenticated using (true);
create policy "Anyone can read vendors" on public.vendors
  for select to anon, authenticated using (true);
create policy "Anyone can read menu items" on public.menu_items
  for select to anon, authenticated using (true);

create policy "Admins manage events" on public.events
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage vendors" on public.vendors
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage menu items" on public.menu_items
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Orders hold names and phone numbers, so only staff can read them.
create policy "Staff read orders" on public.orders
  for select to authenticated
  using (public.is_admin() or public.works_vendor(vendor_id));

create policy "Staff read order items" on public.order_items
  for select to authenticated
  using (exists (
    select 1 from public.orders o
    where o.id = order_id and (public.is_admin() or public.works_vendor(o.vendor_id))
  ));

create policy "Users see their own admin row" on public.admins
  for select to authenticated using (user_id = (select auth.uid()));
create policy "Users see their own kitchen rows" on public.kitchen_staff
  for select to authenticated
  using (user_id = (select auth.uid()) or public.is_admin());
create policy "Admins manage kitchen staff" on public.kitchen_staff
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Guests never touch these tables directly, even if a policy is added later
-- by mistake.
revoke all on public.orders, public.order_items, public.admins, public.kitchen_staff from anon;
-- Order changes go through functions with their own checks (later
-- migrations), never direct writes.
revoke insert, update, delete on public.orders, public.order_items from authenticated;
