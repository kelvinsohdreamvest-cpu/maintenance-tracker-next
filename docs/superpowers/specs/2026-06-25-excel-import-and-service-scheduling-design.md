# Excel Import + Service Scheduling — Design

Date: 2026-06-25

## Goal

1. Bulk-import buildings/units/rooms from `clean_room_status_by_condo.xlsx` into the
   existing Condo → Unit → Room → Appliance hierarchy, seeding standard appliances.
2. Make "next service date" a computed value driven by per-appliance-type default
   intervals, instead of requiring a fabricated service record.
3. Add an "Upcoming Service" panel to the dashboard.

## Source data

53 sheets (one per building). Each sheet contains repeated blocks:
`Unit: <number>` / `Building: <label>` header, a column header row, then rows with
`Type` = `Room` (named A/B/C/D/E…) or `Carpark`. Totals: 53 buildings, 175 units,
851 rooms, 205 carparks.

The xlsx holds tenant PII (race/gender/names) — **none of it is imported**; only
condo name, unit number, and room letters are used. The file is **not** committed.

## Part 1 — Import script (idempotent, one-time)

`scripts/import-rooms.mjs`, run with the service-role key. Re-runnable; never duplicates.

**Building-name standardization** (sheet name → canonical condo name), matched
case-insensitively against existing condos:

| Sheet | Canonical |
|---|---|
| 10 Semantan (Block A/B in cells) | 10 Semantan |
| BSP SKY PARK | BSP Sky Park |
| Casa Tiara | Casa Tiara |
| DAman Crimson | Daman Crimson |
| Kelana DPutera | Kelana D'Putera |
| Nikka | Nikka Residence |
| Palladium | Palladium |
| Pantai Hillpark Phase 2 | Pantai Hillpark Phase 2 |
| Pelangi Utama | Pelangi Utama |
| Petalz | Petalz Residences |
| Sfera Residency | Sfera Residency |
| USJ Landed | USJ Landed |
| Academia | Academia |
| Platinum Arena | Platinum Arena |
| (all others) | sheet name as-is |

**Dedup rules (all case-insensitive):**
- Condo by name → reuse or insert
- Unit by (condo_id, name) where name = Excel unit number; `block` left null
- Room by (unit_id, name) where name = `ROOM <LETTER>`, type `Normal`
- Common Area: one per unit, name `Common Area`, type `Common Area`
- Appliance by (room_id, type) → add only if that type is absent in the room

**What gets seeded per unit:**
- Each normal room → ensure 1 `Air Cond`
- The Common Area → ensure 1 `Water Dispenser` + 1 `Washing Machine`

**Carparks:** skipped entirely.

**Service records:** none are created (see Part 2 rationale).

## Part 2 — Computed next-service date + default intervals

Fabricating a "serviced today" record for brand-new appliances is dishonest and
hides that they have no service history. Instead:

- Migration `002_appliance_default_intervals.sql`: add
  `appliance_types.default_interval_days int not null default 365`.
  Seed: Air Cond = 730, Washing Machine = 365, Water Dispenser = 365, rest = 365.
  Mirror the change into `supabase/schema.sql`.
- Shared helper `lib/serviceSchedule.ts`:
  - `effectiveNextDue(appliance, latestRecord, intervalDays)`:
    - if a service record exists → its `next_service_date`
    - else → `(purchased_date ?? created_at) + intervalDays`
  - `status(nextDue)` → overdue / due-soon (≤14d) / ok, reused by badges.
- **Appliance Types page** (`/appliance-types`): per-type editable interval (days) with
  an `updateInterval` action.
- **New service-record form**: a small client component auto-fills
  `next_service_date = service_date + intervalDays` whenever the date changes, still
  fully editable before submit.

## Part 3 — Dashboard "Upcoming Service" panel

Rendered above "Recent Service Records" on `app/(app)/page.tsx`.

- Query appliances joined to room → unit → condo and their service records; pull each
  type's `default_interval_days`; compute `effectiveNextDue` in JS.
- Filter to items with a due date, sort ascending (soonest/overdue first), limit ~20.
- Columns: **Location** (Condo › Unit › Room) · **Appliance** (what) · **Last service**
  (when, or "—") · **Issue** (problem, or "—") · **Next service due** (when).
- Overdue = red, due-soon = yellow, matching existing badge styles. Bilingual.

## i18n

Add zh/en keys for the new dashboard panel headers, the interval field label/help on
the appliance-types page, and any new column headers, following `lib/i18n.ts`.

## Out of scope

Editing/removing existing test data; carpark tracking; tenant data; notifications.
