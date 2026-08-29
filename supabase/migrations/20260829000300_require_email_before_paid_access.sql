-- Paid reports are held until the buyer supplies the email address for PDF delivery.
alter table public.report_access drop constraint if exists report_access_access_status_check;
alter table public.report_access add constraint report_access_access_status_check
  check (access_status in ('awaiting_email','granted','revoked'));
