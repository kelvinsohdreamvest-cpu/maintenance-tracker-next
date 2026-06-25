// Service-scheduling logic shared by the dashboard, room view, and service forms.
//
// An appliance's "next due" date comes from one of two places:
//   - if it has service history → the latest record's next_service_date
//   - otherwise → (purchased_date ?? created_at) + the type's default interval
// This lets a brand-new appliance show a sensible due date without us fabricating
// a service record that claims it was already serviced.

export type ServiceRecordLite = {
  service_date: string | null;
  next_service_date: string | null;
};

/** Add `days` to an ISO date string (YYYY-MM-DD), returning a new ISO date. */
export function addDays(isoDate: string, days: number): string {
  const d = new Date(isoDate + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export type NextDue = {
  nextDue: string | null;
  lastService: string | null;
  /** Where nextDue came from: a real service record, or the install-date fallback. */
  basis: 'record' | 'install';
};

export function effectiveNextDue(opts: {
  purchasedDate?: string | null;
  createdAt: string; // timestamptz / ISO; only the date part is used
  records: ServiceRecordLite[];
  intervalDays: number;
}): NextDue {
  const { purchasedDate, createdAt, records, intervalDays } = opts;

  if (records.length > 0) {
    const latest = [...records].sort((a, b) =>
      (a.service_date || '').localeCompare(b.service_date || '')
    )[records.length - 1];
    return {
      nextDue: latest.next_service_date ?? null,
      lastService: latest.service_date ?? null,
      basis: 'record',
    };
  }

  const base = (purchasedDate || createdAt || '').slice(0, 10);
  return {
    nextDue: base ? addDays(base, intervalDays) : null,
    lastService: null,
    basis: 'install',
  };
}

export type ServiceStatus = 'no-date' | 'overdue' | 'due-soon' | 'ok';

export function serviceStatus(
  nextDue: string | null,
  today: string,
  soonDays = 14
): ServiceStatus {
  if (!nextDue) return 'no-date';
  if (nextDue < today) return 'overdue';
  if (nextDue <= addDays(today, soonDays)) return 'due-soon';
  return 'ok';
}
