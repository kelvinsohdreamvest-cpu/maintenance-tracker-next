const BEHAVIORS = ['Casual', 'Cooperative', 'Strict', 'Difficult', 'Not Contacted'];
const BEHAVIOR_LABEL: Record<string, string> = {
  Casual: '😎 Casual',
  Cooperative: '👍 Cooperative',
  Strict: '🤐 Strict',
  Difficult: '😤 Difficult',
  'Not Contacted': '❓ Not Contacted',
};

type Unit = {
  name?: string;
  block?: string | null;
  owner_name?: string | null;
  owner_behavior?: string | null;
  notes?: string | null;
};

export default function UnitFields({ unit }: { unit?: Unit }) {
  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="label">Unit / House No. *</label>
          <input name="name" required defaultValue={unit?.name || ''} placeholder="e.g. A-01-01, No. 12" className="input" />
        </div>
        <div>
          <label className="label">Block / Phase</label>
          <input name="block" defaultValue={unit?.block || ''} placeholder="e.g. Block A, Phase 1" className="input" />
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
        <div>
          <label className="label">Owner Name</label>
          <input name="owner_name" defaultValue={unit?.owner_name || ''} placeholder="e.g. John Tan" className="input" />
        </div>
        <div>
          <label className="label">Owner Behavior</label>
          <select name="owner_behavior" defaultValue={unit?.owner_behavior || ''} className="input">
            <option value="">-- Not Set --</option>
            {BEHAVIORS.map((b) => (
              <option key={b} value={b}>{BEHAVIOR_LABEL[b]}</option>
            ))}
          </select>
        </div>
      </div>
      <div className="mt-4">
        <label className="label">Notes</label>
        <textarea name="notes" rows={3} defaultValue={unit?.notes || ''} className="input" />
      </div>
    </>
  );
}
