-- Sample data for local development. Runs on `npm run db:reset`.
-- Everything here is made up. Phone numbers use the 555-01xx range, which is
-- reserved for fiction.
--
-- Fixed IDs make the sample easy to find:
--   Event   bramble-creek-harvest-days
--   Vendor  bramble-creek-kitchen  (the farm's own food)
--   Vendor  cider-house            (a visiting truck)

insert into public.events (id, slug, name, venue, starts_on, ends_on, next_order_number) values
  ('00000000-0000-4000-8000-000000000001',
   'bramble-creek-harvest-days',
   'Harvest Days at Bramble Creek Farm',
   'Bramble Creek Farm, 1200 Orchard Rd',
   date '2026-10-03', date '2026-11-29',
   4);

insert into public.vendors (id, event_id, slug, name, description, avg_prep_minutes, sort_order) values
  ('00000000-0000-4000-8000-000000000101',
   '00000000-0000-4000-8000-000000000001',
   'bramble-creek-kitchen', 'Bramble Creek Kitchen',
   'Smoked on the farm since sunrise. Window by the red barn.',
   8, 1),
  ('00000000-0000-4000-8000-000000000102',
   '00000000-0000-4000-8000-000000000001',
   'cider-house', 'The Cider House',
   'Hot cider and donuts fried to order. Look for the green truck by the pumpkin patch.',
   5, 2);

insert into public.menu_items (id, vendor_id, name, description, price_cents, is_sold_out, sort_order) values
  -- Bramble Creek Kitchen
  ('00000000-0000-4000-8000-000000001001', '00000000-0000-4000-8000-000000000101',
   'Pulled pork sandwich', 'Hickory-smoked pork, vinegar slaw, toasted bun.', 1100, false, 1),
  ('00000000-0000-4000-8000-000000001002', '00000000-0000-4000-8000-000000000101',
   'Brisket plate', 'Sliced brisket with two sides and cornbread.', 1600, false, 2),
  ('00000000-0000-4000-8000-000000001003', '00000000-0000-4000-8000-000000000101',
   'Mac and cheese', null, 500, false, 3),
  ('00000000-0000-4000-8000-000000001004', '00000000-0000-4000-8000-000000000101',
   'Collard greens', null, 400, false, 4),
  ('00000000-0000-4000-8000-000000001005', '00000000-0000-4000-8000-000000000101',
   'Fried peach hand pie', 'Made with this summer''s peaches.', 500, true, 5),
  -- The Cider House
  ('00000000-0000-4000-8000-000000002001', '00000000-0000-4000-8000-000000000102',
   'Apple cider donuts (half dozen)', 'Rolled in cinnamon sugar.', 800, false, 1),
  ('00000000-0000-4000-8000-000000002002', '00000000-0000-4000-8000-000000000102',
   'Hot spiced cider', '16 oz.', 400, false, 2),
  ('00000000-0000-4000-8000-000000002003', '00000000-0000-4000-8000-000000000102',
   'Cold cider', '16 oz.', 350, false, 3),
  ('00000000-0000-4000-8000-000000002004', '00000000-0000-4000-8000-000000000102',
   'Kettle corn', 'Big bag.', 600, false, 4);

-- A few open orders so the kitchen screen has something on it.
insert into public.orders (id, event_id, vendor_id, order_number, guest_name, phone, status, total_cents, created_at, ready_at) values
  ('00000000-0000-4000-8000-000000010001', '00000000-0000-4000-8000-000000000001',
   '00000000-0000-4000-8000-000000000101', 1, 'Dana', '+14045550101', 'ready', 2700,
   now() - interval '14 minutes', now() - interval '2 minutes'),
  ('00000000-0000-4000-8000-000000010002', '00000000-0000-4000-8000-000000000001',
   '00000000-0000-4000-8000-000000000101', 2, 'Marcus', '+14045550102', 'placed', 1100,
   now() - interval '9 minutes', null),
  ('00000000-0000-4000-8000-000000010003', '00000000-0000-4000-8000-000000000001',
   '00000000-0000-4000-8000-000000000102', 3, 'Priya', '+14045550103', 'placed', 1600,
   now() - interval '4 minutes', null);

insert into public.order_items (order_id, menu_item_id, name, price_cents, quantity) values
  ('00000000-0000-4000-8000-000000010001', '00000000-0000-4000-8000-000000001001', 'Pulled pork sandwich', 1100, 2),
  ('00000000-0000-4000-8000-000000010001', '00000000-0000-4000-8000-000000001003', 'Mac and cheese', 500, 1),
  ('00000000-0000-4000-8000-000000010002', '00000000-0000-4000-8000-000000001001', 'Pulled pork sandwich', 1100, 1),
  ('00000000-0000-4000-8000-000000010003', '00000000-0000-4000-8000-000000002001', 'Apple cider donuts (half dozen)', 800, 1),
  ('00000000-0000-4000-8000-000000010003', '00000000-0000-4000-8000-000000002002', 'Hot spiced cider', 400, 2);
