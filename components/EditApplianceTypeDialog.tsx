'use client';

import { useState } from 'react';
import { updateType } from '@/app/(app)/appliance-types/actions';

export default function EditApplianceTypeDialog({
  id,
  name,
  intervalDays,
  labels,
}: {
  id: number;
  name: string;
  intervalDays: number;
  labels: {
    edit: string;
    title: string;
    nameLabel: string;
    intervalLabel: string;
    days: string;
    save: string;
    cancel: string;
  };
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button type="button" className="btn btn-sm btn-secondary" onClick={() => setOpen(true)}>
        {labels.edit}
      </button>
      {open && (
        <div
          onClick={() => setOpen(false)}
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50, padding: '1rem' }}
        >
          <div onClick={(e) => e.stopPropagation()} className="card !mb-0" style={{ width: 'min(420px, 100%)', textAlign: 'left' }}>
            <h3 className="font-semibold text-lg mb-4">{labels.title}</h3>
            <form action={updateType.bind(null, id)}>
              <label className="label">{labels.nameLabel}</label>
              <input name="name" defaultValue={name} required className="input mb-4" />
              <label className="label">{labels.intervalLabel}</label>
              <div className="flex items-center gap-2 mb-5">
                <input type="number" name="days" min="0" defaultValue={intervalDays} required className="input" style={{ width: 120 }} />
                <span className="text-gray-400 text-sm">{labels.days}</span>
              </div>
              <div className="flex gap-2 justify-end">
                <button type="button" className="btn btn-secondary" onClick={() => setOpen(false)}>{labels.cancel}</button>
                <button type="submit" className="btn btn-primary">{labels.save}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
