create table public.guide_subscribers (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 100),
  email text not null unique check (char_length(email) between 3 and 254),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index guide_subscribers_updated_at_idx
  on public.guide_subscribers (updated_at desc);

alter table public.guide_subscribers enable row level security;

create policy "Authenticated users can view guide subscribers"
  on public.guide_subscribers
  for select
  to authenticated
  using (true);
