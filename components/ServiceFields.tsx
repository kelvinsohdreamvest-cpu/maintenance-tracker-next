type Record = {
  service_date?: string;
  next_service_date?: string | null;
  issue?: string | null;
  action_taken?: string | null;
  technician?: string | null;
  cost?: number | null;
  notes?: string | null;
};

export default function ServiceFields({ record, today }: { record?: Record; today: string }) {
  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="label">Service Date *</label>
          <input type="date" name="service_date" required defaultValue={record?.service_date || today} className="input" />
        </div>
        <div>
          <label className="label">Next Service Date</label>
          <input type="date" name="next_service_date" defaultValue={record?.next_service_date || ''} className="input" />
        </div>
      </div>
      <div className="mt-4">
        <label className="label">Issue / Problem Found</label>
        <textarea name="issue" rows={2} defaultValue={record?.issue || ''} placeholder="Describe the problem or reason for service..." className="input" />
      </div>
      <div className="mt-4">
        <label className="label">Action Taken / Work Done</label>
        <textarea name="action_taken" rows={2} defaultValue={record?.action_taken || ''} placeholder="What was done, parts replaced, etc." className="input" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
        <div>
          <label className="label">Technician / Company</label>
          <input name="technician" defaultValue={record?.technician || ''} placeholder="e.g. ABC Aircond Service" className="input" />
        </div>
        <div>
          <label className="label">Cost (RM)</label>
          <input type="number" name="cost" step="0.01" min="0" defaultValue={record?.cost ?? ''} placeholder="0.00" className="input" />
        </div>
      </div>
      <div className="mt-4">
        <label className="label">Additional Notes</label>
        <textarea name="notes" rows={2} defaultValue={record?.notes || ''} className="input" />
      </div>
    </>
  );
}
