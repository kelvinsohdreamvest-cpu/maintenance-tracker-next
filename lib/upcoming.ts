import { createClient } from '@/lib/supabase/server';
import { addDays, effectiveNextDue, serviceStatus, type ServiceStatus } from '@/lib/serviceSchedule';

// One appliance's upcoming-service summary, with location resolved.
export type UpcomingRow = {
  id: number;
  type: string;
  condoName: string | null;
  unitName: string | null;
  roomName: string | null;
  location: string;
  lastService: string | null;
  issue: string | null;
  nextDue: string | null;
  status: ServiceStatus;
};

export type UpcomingFilters = {
  building?: string; // condo name
  type?: string; // appliance type
  status?: ServiceStatus; // 'overdue' | 'due-soon' | 'ok'
  dueWithinDays?: number; // keep items due on/before today + N
};

type RawAppliance = {
  id: number;
  type: string;
  purchased_date: string | null;
  created_at: string;
  rooms: { name: string; units: { name: string; condos: { name: string } | null } | null } | null;
  service_records: { service_date: string | null; next_service_date: string | null; issue: string | null }[];
};

// Compute the upcoming-service list across all appliances, newest-due first
// (overdue therefore sorts to the top). Shared by the dashboard (top N) and the
// full /service/upcoming page (filtered). Filtering is done in memory because the
// due date is computed, not a stored column — fine at the current scale.
export async function getUpcoming(filters: UpcomingFilters = {}): Promise<UpcomingRow[]> {
  const supabase = await createClient();
  const today = new Date().toISOString().slice(0, 10);

  const { data: typeRows } = await supabase
    .from('appliance_types')
    .select('name, default_interval_days');
  const intervalByType = new Map((typeRows || []).map((r) => [r.name, r.default_interval_days as number]));

  const appliances: RawAppliance[] = [];
  for (let from = 0; ; from += 1000) {
    const { data } = await supabase
      .from('appliances')
      .select('id, type, purchased_date, created_at, rooms(name, units(name, condos(name))), service_records(service_date, next_service_date, issue)')
      .range(from, from + 999);
    if (!data || data.length === 0) break;
    appliances.push(...(data as unknown as RawAppliance[]));
    if (data.length < 1000) break;
  }

  let rows: UpcomingRow[] = appliances
    .map((a) => {
      const due = effectiveNextDue({
        purchasedDate: a.purchased_date,
        createdAt: a.created_at,
        records: a.service_records,
        intervalDays: intervalByType.get(a.type) ?? 365,
      });
      const latest = [...a.service_records].sort((x, y) =>
        (x.service_date || '').localeCompare(y.service_date || '')
      )[a.service_records.length - 1];
      const room = a.rooms;
      const unit = room?.units ?? null;
      const condo = unit?.condos ?? null;
      return {
        id: a.id,
        type: a.type,
        condoName: condo?.name ?? null,
        unitName: unit?.name ?? null,
        roomName: room?.name ?? null,
        location: [condo?.name, unit?.name, room?.name].filter(Boolean).join(' › ') || '—',
        lastService: due.lastService,
        issue: latest?.issue || null,
        nextDue: due.nextDue,
        status: serviceStatus(due.nextDue, today),
      };
    })
    .filter((r) => r.nextDue);

  if (filters.building) rows = rows.filter((r) => r.condoName === filters.building);
  if (filters.type) rows = rows.filter((r) => r.type === filters.type);
  if (filters.status) rows = rows.filter((r) => r.status === filters.status);
  if (filters.dueWithinDays != null) {
    const limit = addDays(today, filters.dueWithinDays);
    rows = rows.filter((r) => (r.nextDue as string) <= limit);
  }

  rows.sort((a, b) => (a.nextDue || '').localeCompare(b.nextDue || ''));
  return rows;
}
