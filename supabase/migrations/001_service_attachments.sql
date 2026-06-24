-- Migration: let an attachment also belong to a specific service record.
-- Appliance-level docs (purchase receipt / warranty) keep service_record_id NULL.
-- Service receipts set service_record_id to the record they belong to.
-- Safe + additive — run once in Supabase SQL Editor.

alter table public.attachments
  add column if not exists service_record_id bigint
  references public.service_records(id) on delete cascade;

create index if not exists attachments_service_record_id_idx
  on public.attachments(service_record_id);
