-- Mobile Numerology initial schema. Apply with `supabase db push` or the Supabase SQL editor.
create extension if not exists "pgcrypto";

create table public.products (
  slug text primary key,
  name text not null,
  price_paise integer not null check (price_paise >= 0),
  description text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
create table public.numerology_reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  customer_email text check (customer_email ~* '^[^[:space:]@]+@[^[:space:]@]+\\.[^[:space:]@]+$'),
  mobile_number text not null check (mobile_number ~ '^[0-9]{10}$'),
  date_of_birth date not null,
  driver_number smallint not null check (driver_number between 1 and 9),
  conductor_number smallint not null check (conductor_number between 1 and 9),
  mobile_total smallint not null check (mobile_total between 1 and 9),
  score smallint not null check (score between 0 and 100),
  report_data jsonb not null,
  created_at timestamptz not null default now()
);
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  report_id uuid not null references public.numerology_reports(id) on delete cascade,
  product_slug text not null references public.products(slug),
  amount integer not null check (amount >= 0),
  currency text not null default 'INR', gateway text not null default 'razorpay',
  gateway_order_id text unique, gateway_payment_id text unique,
  status text not null default 'created' check (status in ('created','paid','failed','refunded')),
  paid_at timestamptz, created_at timestamptz not null default now()
);
create table public.report_access (
  id uuid primary key default gen_random_uuid(), report_id uuid not null references public.numerology_reports(id) on delete cascade,
  product_slug text not null references public.products(slug), order_id uuid references public.orders(id) on delete set null,
  access_status text not null default 'granted' check (access_status in ('awaiting_email','granted','revoked')),
  created_at timestamptz not null default now(), unique(report_id, product_slug)
);
create index reports_user_idx on public.numerology_reports(user_id); create index orders_report_idx on public.orders(report_id); create index orders_gateway_idx on public.orders(gateway_order_id);

-- Server API uses the service role. Logged-in customers may only read their own records.
alter table public.products enable row level security; alter table public.numerology_reports enable row level security; alter table public.orders enable row level security; alter table public.report_access enable row level security;
create policy "active products readable" on public.products for select using (is_active = true);
create policy "users read their reports" on public.numerology_reports for select using (auth.uid() = user_id);
create policy "users read their orders" on public.orders for select using (auth.uid() = user_id);
create policy "users read their report access" on public.report_access for select using (exists (select 1 from public.numerology_reports r where r.id=report_access.report_id and r.user_id=auth.uid()));

insert into public.products (slug,name,price_paise,description) values
('free','Free Report',0,'Core numbers and harmony score'),('basic','Basic Report',9900,'Strengths, guidance, lucky days and colours'),('detailed','Detailed Report',19900,'Full pattern reading and action plan') on conflict (slug) do update set name=excluded.name, price_paise=excluded.price_paise, description=excluded.description;
