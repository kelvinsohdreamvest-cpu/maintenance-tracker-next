type Appliance = {
  type?: string;
  brand?: string | null;
  model?: string | null;
  purchased_date?: string | null;
  notes?: string | null;
};

export default function ApplianceFields({
  types,
  appliance,
}: {
  types: string[];
  appliance?: Appliance;
}) {
  return (
    <>
      <div className="mb-4">
        <label className="label">Appliance Type *</label>
        <select name="type" required defaultValue={appliance?.type || ''} className="input">
          <option value="">-- Select Type --</option>
          {types.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="label">Brand</label>
          <input name="brand" defaultValue={appliance?.brand || ''} placeholder="e.g. Daikin, Samsung" className="input" />
        </div>
        <div>
          <label className="label">Model</label>
          <input name="model" defaultValue={appliance?.model || ''} placeholder="e.g. FTK25TV" className="input" />
        </div>
      </div>
      <div className="mt-4">
        <label className="label">Purchase Date</label>
        <input type="date" name="purchased_date" defaultValue={appliance?.purchased_date || ''} className="input" />
      </div>
      <div className="mt-4">
        <label className="label">Notes</label>
        <textarea name="notes" rows={3} defaultValue={appliance?.notes || ''} className="input" />
      </div>
    </>
  );
}
