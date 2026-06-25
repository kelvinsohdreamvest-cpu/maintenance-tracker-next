'use client';

import { useState } from 'react';

function addDays(iso: string, days: number) {
  const d = new Date(iso + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

// Service date + next-service date inputs. When the service date changes, the
// next-service date auto-advances by the appliance type's default interval —
// until the user edits it by hand, after which it stays put.
export default function ServiceDateFields({
  today,
  intervalDays,
  initialServiceDate,
  initialNextDate,
  serviceLabel,
  nextLabel,
  hint,
}: {
  today: string;
  intervalDays: number;
  initialServiceDate?: string;
  initialNextDate?: string;
  serviceLabel: string;
  nextLabel: string;
  hint?: string;
}) {
  const startService = initialServiceDate || today;
  const [service, setService] = useState(startService);
  const [next, setNext] = useState(
    initialNextDate || (intervalDays ? addDays(startService, intervalDays) : '')
  );
  // Keep auto-advancing the next date until the user overrides it manually.
  const [auto, setAuto] = useState(!initialNextDate);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <div>
        <label className="label">{serviceLabel}</label>
        <input
          type="date"
          name="service_date"
          required
          value={service}
          onChange={(e) => {
            setService(e.target.value);
            if (auto && intervalDays && e.target.value) {
              setNext(addDays(e.target.value, intervalDays));
            }
          }}
          className="input"
        />
      </div>
      <div>
        <label className="label">{nextLabel}</label>
        <input
          type="date"
          name="next_service_date"
          value={next}
          onChange={(e) => {
            setNext(e.target.value);
            setAuto(false);
          }}
          className="input"
        />
        {hint && auto && intervalDays > 0 && (
          <p className="text-gray-400 text-xs mt-1">{hint}</p>
        )}
      </div>
    </div>
  );
}
