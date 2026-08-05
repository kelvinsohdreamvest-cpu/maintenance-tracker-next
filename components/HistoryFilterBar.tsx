'use client';

import { useRouter, useSearchParams } from 'next/navigation';

type Current = { from: string; to: string; building: string; type: string };

export default function HistoryFilterBar({
  condos,
  types,
  current,
  labels,
}: {
  condos: string[];
  types: string[];
  current: Current;
  labels: { from: string; to: string; building: string; type: string; all: string; reset: string };
}) {
  const router = useRouter();
  const sp = useSearchParams();

  const update = (key: keyof Current, value: string) => {
    const params = new URLSearchParams(sp.toString());
    if (value) params.set(key, value);
    else params.delete(key);
    params.delete('page'); // changing a filter goes back to the first page
    const qs = params.toString();
    router.push('/history' + (qs ? `?${qs}` : ''));
  };

  return (
    <div className="card flex flex-wrap items-end gap-3">
      <div>
        <label className="label">{labels.from}</label>
        <input type="date" value={current.from} onChange={(e) => update('from', e.target.value)} className="input" />
      </div>
      <div>
        <label className="label">{labels.to}</label>
        <input type="date" value={current.to} onChange={(e) => update('to', e.target.value)} className="input" />
      </div>
      <div>
        <label className="label">{labels.building}</label>
        <select value={current.building} onChange={(e) => update('building', e.target.value)} className="input" style={{ minWidth: 160 }}>
          <option value="">{labels.all}</option>
          {condos.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>
      <div>
        <label className="label">{labels.type}</label>
        <select value={current.type} onChange={(e) => update('type', e.target.value)} className="input">
          <option value="">{labels.all}</option>
          {types.map((ty) => <option key={ty} value={ty}>{ty}</option>)}
        </select>
      </div>
      {(current.from || current.to || current.building || current.type) && (
        <button type="button" onClick={() => router.push('/history')} className="btn btn-secondary">
          {labels.reset}
        </button>
      )}
    </div>
  );
}
