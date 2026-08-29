-- Run this after the initial migration if it has already been applied.
-- PostgreSQL's regex parser interpreted the original escaped shorthand differently.
alter table public.numerology_reports
  drop constraint if exists numerology_reports_mobile_number_check;

alter table public.numerology_reports
  add constraint numerology_reports_mobile_number_check
  check (mobile_number ~ '^[0-9]{10}$');
