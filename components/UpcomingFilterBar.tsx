'use client';

import { useRouter } from 'next/navigation';

type Current = { building: string; type: string; status: string; due: string };

export default function UpcomingFilterBar({
  condos,
  types,
  current,
  labels,
}: {
  condos: string[];
  types: string[];
  current: Current;
  labels: {
    building: string;
    type: string;
    status: string;
    dueWithin: string;
    all: string;
    overdue: string;
    dueSoon: string;
    ok: string;
    days: string;
    year: string;
    reset: string;
  };
}) {
  const router = useRouter();

  const update = (key: keyof Current, value: string) => {
    const next = { ...current, [key]: value };
    const params = new URLSearchParams();
    if (next.building) params.set('building', next.building);
    if (next.type) params.set('type', next.type);
    if (next.status) params.set('status', next.status);
    if (next.due) params.set('due', next.due);
    const qs = params.toString();
    router.push('/service/upcoming' + (qs ? `?${qs}` : ''));
  };

  const dueOptions = [
    { v: '30', label: `30 ${labels.days}` },
    { v: '60', label: `60 ${labels.days}` },
    { v: '90', label: `90 ${labels.days}` },
    { v: '365', label: labels.year },
  ];

  return (
    <div className="card flex flex-wrap items-end gap-3">
      <div>
        <label className="label">{labels.building}</label>
        <select value={current.building} onChange={(e) => update('building', e.target.value)} className="input" style={{ minWidth: 160 }}>
          <option value="">{labels.all}</option>
          {condos.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>
      <div>
        <label className="label">{labels.status}</label>
        <select value={current.status} onChange={(e) => update('status', e.target.value)} className="input">
          <option value="">{labels.all}</option>
          <option value="overdue">{labels.overdue}</option>
          <option value="due-soon">{labels.dueSoon}</option>
          <option value="ok">{labels.ok}</option>
        </select>
      </div>
      <div>
        <label className="label">{labels.type}</label>
        <select value={current.type} onChange={(e) => update('type', e.target.value)} className="input">
          <option value="">{labels.all}</option>
          {types.map((ty) => <option key={ty} value={ty}>{ty}</option>)}
        </select>
      </div>
      <div>
        <label className="label">{labels.dueWithin}</label>
        <select value={current.due} onChange={(e) => update('due', e.target.value)} className="input">
          <option value="">{labels.all}</option>
          {dueOptions.map((o) => <option key={o.v} value={o.v}>{o.label}</option>)}
        </select>
      </div>
      {(current.building || current.type || current.status || current.due) && (
        <button type="button" onClick={() => router.push('/service/upcoming')} className="btn btn-secondary">
          {labels.reset}
        </button>
      )}
    </div>
  );
}
