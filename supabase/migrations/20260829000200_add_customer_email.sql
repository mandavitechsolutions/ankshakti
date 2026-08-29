-- Run this in Supabase SQL Editor for an existing database.
alter table public.numerology_reports add column if not exists customer_email text;
alter table public.numerology_reports drop constraint if exists numerology_reports_customer_email_check;
alter table public.numerology_reports add constraint numerology_reports_customer_email_check
  check (customer_email is null or customer_email ~* '^[^[:space:]@]+@[^[:space:]@]+\\.[^[:space:]@]+$');

insert into public.products (slug,name,price_paise,description) values
('free','Free Report',0,'Core numbers and harmony score'),
('basic','Basic Report',9900,'Strengths, guidance, lucky days and colours'),
('detailed','Detailed Report',19900,'Full pattern reading and action plan')
on conflict (slug) do update set name=excluded.name, price_paise=excluded.price_paise, description=excluded.description;
