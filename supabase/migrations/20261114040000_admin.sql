-- Admin setup.

-- /e/<event>/checkout is the checkout page, so no vendor can use that address.
alter table public.vendors
  add constraint vendors_slug_not_reserved check (slug <> 'checkout');
