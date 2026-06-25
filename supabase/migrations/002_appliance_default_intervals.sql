-- Migration: per-appliance-type default service interval (in days).
-- Used to (a) auto-fill next_service_date on new service records, and
-- (b) compute an appliance's next-due date when it has no service history yet
-- (install/created date + interval). Safe + additive — run once.

alter table public.appliance_types
  add column if not exists default_interval_days int not null default 365;

-- Sensible starting points (editable on the Appliance Types page):
update public.appliance_types set default_interval_days = 730
  where name = 'Air Cond';                                  -- 2 years
update public.appliance_types set default_interval_days = 365
  where name in ('Washing Machine', 'Water Dispenser');     -- 1 year
