-- "Request a pilot" submissions from the home page. Written only by the
-- server (secret key); admins can read them.
create table public.pilot_requests (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 120),
  organization text not null check (char_length(organization) between 1 and 200),
  email text not null check (char_length(email) between 3 and 254),
  created_at timestamptz not null default now()
);

alter table public.pilot_requests enable row level security;

create policy "Admins read pilot requests" on public.pilot_requests
  for select to authenticated using (public.is_admin());

revoke all on public.pilot_requests from anon;
revoke insert, update, delete on public.pilot_requests from authenticated;
