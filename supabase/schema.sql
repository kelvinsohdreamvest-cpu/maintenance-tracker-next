-- ============================================================
--  Maintenance Tracker — Supabase schema
--  Paste this whole file into Supabase Studio → SQL Editor → Run.
--  Safe to re-run (drops are guarded). Uses Supabase Auth + RLS.
-- ============================================================

-- ----------------------------------------------------------------
--  PROFILES  (extends Supabase Auth's auth.users with role/name)
-- ----------------------------------------------------------------
create table if not exists public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  username    text unique,
  full_name   text,
  role        text not null default 'staff' check (role in ('admin','staff')),
  active      boolean not null default true,
  created_at  timestamptz not null default now()
);

-- When a new auth user is created, auto-create their profile row.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, username, full_name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1)),
    new.raw_user_meta_data->>'full_name',
    coalesce(new.raw_user_meta_data->>'role', 'staff')
  )
  on conflict (id) do nothing;
  return new;
end; $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Helper: is the current logged-in user an active admin?
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin' and active
  );
$$;

-- ----------------------------------------------------------------
--  CORE DATA  (Condo → Unit → Room → Appliance → Service Record)
-- ----------------------------------------------------------------
create table if not exists public.condos (
  id          bigint generated always as identity primary key,
  name        text not null,
  notes       text,
  created_at  timestamptz not null default now()
);

create table if not exists public.units (
  id             bigint generated always as identity primary key,
  condo_id       bigint not null references public.condos(id) on delete cascade,
  name           text not null,
  block          text,
  owner_name     text,
  owner_behavior text,            -- 'Casual' | 'Cooperative' | 'Strict' | 'Difficult' | 'Not Contacted'
  notes          text,
  created_at     timestamptz not null default now()
);
create index if not exists units_condo_id_idx on public.units(condo_id);

create table if not exists public.rooms (
  id          bigint generated always as identity primary key,
  unit_id     bigint not null references public.units(id) on delete cascade,
  name        text not null,
  type        text not null default 'Normal',   -- 'Normal' | 'Common Area'
  notes       text,
  created_at  timestamptz not null default now()
);
create index if not exists rooms_unit_id_idx on public.rooms(unit_id);

create table if not exists public.appliances (
  id              bigint generated always as identity primary key,
  room_id         bigint not null references public.rooms(id) on delete cascade,
  type            text not null,
  brand           text,
  model           text,
  purchased_date  date,
  notes           text,
  created_at      timestamptz not null default now()
);
create index if not exists appliances_room_id_idx on public.appliances(room_id);

create table if not exists public.service_records (
  id                 bigint generated always as identity primary key,
  appliance_id       bigint not null references public.appliances(id) on delete cascade,
  service_date       date not null,
  next_service_date  date,
  issue              text,
  action_taken       text,
  technician         text,
  cost               numeric(10,2),
  notes              text,
  created_at         timestamptz not null default now()
);
create index if not exists service_records_appliance_id_idx on public.service_records(appliance_id);

-- Receipts / warranty cards. The file itself lives in Supabase Storage;
-- this table stores the path + metadata.
create table if not exists public.attachments (
  id            bigint generated always as identity primary key,
  appliance_id  bigint not null references public.appliances(id) on delete cascade,
  service_record_id bigint references public.service_records(id) on delete cascade, -- set for service receipts; NULL for appliance-level docs
  kind          text not null default 'Receipt',  -- 'Receipt' | 'Warranty Card' | 'Service Receipt'
  storage_path  text not null,                     -- path inside the 'attachments' bucket
  original_name text,
  mime_type     text,
  uploaded_by   uuid references auth.users(id),
  created_at    timestamptz not null default now()
);
create index if not exists attachments_appliance_id_idx on public.attachments(appliance_id);

-- Admin-managed list of appliance types shown in the dropdown.
create table if not exists public.appliance_types (
  id          bigint generated always as identity primary key,
  name        text not null unique,
  sort_order  int not null default 0,
  default_interval_days int not null default 365,  -- auto next-service offset
  created_at  timestamptz not null default now()
);

-- Who did what, when.
create table if not exists public.audit_log (
  id           bigint generated always as identity primary key,
  user_id      uuid references auth.users(id),
  username     text,
  action       text not null,        -- 'created' | 'edited' | 'deleted'
  entity_type  text not null,        -- 'condo' | 'unit' | 'room' | 'appliance' | ...
  entity_name  text,
  detail       text,
  created_at   timestamptz not null default now()
);
create index if not exists audit_log_created_at_idx on public.audit_log(created_at desc);

-- ----------------------------------------------------------------
--  SEED  (default appliance types)
-- ----------------------------------------------------------------
insert into public.appliance_types (name, sort_order) values
  ('Air Cond', 0), ('Fan', 1), ('Refrigerator', 2), ('Washing Machine', 3),
  ('Dryer', 4), ('Water Dispenser', 5), ('Induction Cooker', 6), ('Oven', 7),
  ('Microwave', 8), ('Water Heater', 9), ('Other', 10)
on conflict (name) do nothing;

-- ----------------------------------------------------------------
--  ROW LEVEL SECURITY
--  Internal tool: any logged-in (authenticated) staff can read+write
--  the data. Only admins manage users + appliance types. Audit log is
--  append-only.
-- ----------------------------------------------------------------
alter table public.profiles        enable row level security;
alter table public.condos          enable row level security;
alter table public.units           enable row level security;
alter table public.rooms           enable row level security;
alter table public.appliances      enable row level security;
alter table public.service_records enable row level security;
alter table public.attachments     enable row level security;
alter table public.appliance_types enable row level security;
alter table public.audit_log       enable row level security;

-- profiles: everyone logged in can read; admins manage; you can update yourself
drop policy if exists profiles_read   on public.profiles;
drop policy if exists profiles_admin  on public.profiles;
drop policy if exists profiles_self   on public.profiles;
create policy profiles_read  on public.profiles for select to authenticated using (true);
create policy profiles_admin on public.profiles for all    to authenticated using (public.is_admin()) with check (public.is_admin());
create policy profiles_self  on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

-- Data tables: full access for any authenticated user.
do $$
declare t text;
begin
  foreach t in array array['condos','units','rooms','appliances','service_records','attachments'] loop
    execute format('drop policy if exists %1$s_all on public.%1$s', t);
    execute format('create policy %1$s_all on public.%1$s for all to authenticated using (true) with check (true)', t);
  end loop;
end $$;

-- appliance_types: everyone reads, admins write.
drop policy if exists types_read  on public.appliance_types;
drop policy if exists types_admin on public.appliance_types;
create policy types_read  on public.appliance_types for select to authenticated using (true);
create policy types_admin on public.appliance_types for all    to authenticated using (public.is_admin()) with check (public.is_admin());

-- audit_log: read + insert for authenticated; never update/delete (immutable).
drop policy if exists audit_read   on public.audit_log;
drop policy if exists audit_insert on public.audit_log;
create policy audit_read   on public.audit_log for select to authenticated using (true);
create policy audit_insert on public.audit_log for insert to authenticated with check (true);

-- ----------------------------------------------------------------
--  STORAGE  (private bucket for receipts / warranty cards)
-- ----------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('attachments', 'attachments', false)
on conflict (id) do nothing;

drop policy if exists attachments_rw on storage.objects;
create policy attachments_rw on storage.objects
  for all to authenticated
  using (bucket_id = 'attachments')
  with check (bucket_id = 'attachments');

-- ============================================================
--  Done. Next: create your first admin user (see README), then
--  the Next.js app connects with the Project URL + anon key.
-- ============================================================
