import { createClient } from '@/lib/supabase/server';
import { requireAdmin } from '@/lib/requireAdmin';
import { addType, deleteType } from './actions';

export default async function ApplianceTypesPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  await requireAdmin();
  const { error } = await searchParams;
  const supabase = await createClient();

  const { data: types } = await supabase.from('appliance_types').select('*').order('sort_order').order('name');
  const { data: appliances } = await supabase.from('appliances').select('type');
  const counts = new Map<string, number>();
  (appliances || []).forEach((a) => counts.set(a.type, (counts.get(a.type) || 0) + 1));

  return (
    <div className="container-page" style={{ maxWidth: 760 }}>
      <h1 className="text-2xl font-bold mb-5">Appliance Types</h1>

      <div className="card">
        <h2 className="font-semibold mb-3">Add New Type</h2>
        {error === 'exists' && <div className="bg-red-100 text-red-600 border border-red-200 rounded-lg px-3 py-2 text-sm mb-4">That type already exists.</div>}
        <form action={addType} className="flex gap-2">
          <input name="name" required placeholder="e.g. Kettle, Vacuum, TV" className="input flex-1" />
          <button className="btn btn-primary">+ Add</button>
        </form>
      </div>

      <div className="card !p-0">
        <div className="table-wrap">
          <table className="data">
            <thead><tr><th>Type</th><th>In Use</th><th></th></tr></thead>
            <tbody>
              {(types || []).map((t) => {
                const n = counts.get(t.name) || 0;
                return (
                  <tr key={t.id}>
                    <td className="font-medium">{t.name}</td>
                    <td>{n > 0 ? <span className="badge badge-blue">{n} appliance{n > 1 ? 's' : ''}</span> : <span className="text-gray-400">—</span>}</td>
                    <td className="text-right">
                      <form action={deleteType.bind(null, t.id, t.name)} className="inline">
                        <button className="btn btn-sm btn-danger">Delete</button>
                      </form>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
      <p className="text-gray-400 text-xs mt-3">Deleting a type only removes it from the dropdown. Appliances already saved with that type are not affected.</p>
    </div>
  );
}
