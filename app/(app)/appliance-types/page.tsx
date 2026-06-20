import { createClient } from '@/lib/supabase/server';
import { requireAdmin } from '@/lib/requireAdmin';
import { getT } from '@/lib/t';
import { addType, deleteType } from './actions';

export default async function ApplianceTypesPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  await requireAdmin();
  const { t } = await getT();
  const { error } = await searchParams;
  const supabase = await createClient();

  const { data: types } = await supabase.from('appliance_types').select('*').order('sort_order').order('name');
  const { data: appliances } = await supabase.from('appliances').select('type');
  const counts = new Map<string, number>();
  (appliances || []).forEach((a) => counts.set(a.type, (counts.get(a.type) || 0) + 1));

  return (
    <div className="container-page" style={{ maxWidth: 760 }}>
      <h1 className="text-2xl font-bold mb-5">{t('appliance_types')}</h1>

      <div className="card">
        <h2 className="font-semibold mb-3">{t('add_new_type')}</h2>
        {error === 'exists' && <div className="bg-red-100 text-red-600 border border-red-200 rounded-lg px-3 py-2 text-sm mb-4">{t('err_type_exists')}</div>}
        <form action={addType} className="flex gap-2">
          <input name="name" required placeholder={t('ph_new_type')} className="input flex-1" />
          <button className="btn btn-primary">{t('add_btn')}</button>
        </form>
      </div>

      <div className="card !p-0">
        <div className="table-wrap">
          <table className="data">
            <thead><tr><th>{t('col_type')}</th><th>{t('in_use')}</th><th></th></tr></thead>
            <tbody>
              {(types || []).map((ty) => {
                const n = counts.get(ty.name) || 0;
                return (
                  <tr key={ty.id}>
                    <td className="font-medium">{ty.name}</td>
                    <td>{n > 0 ? <span className="badge badge-blue">{n} {t('appliances_suffix')}</span> : <span className="text-gray-400">—</span>}</td>
                    <td className="text-right">
                      <form action={deleteType.bind(null, ty.id, ty.name)} className="inline">
                        <button className="btn btn-sm btn-danger">{t('delete')}</button>
                      </form>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
      <p className="text-gray-400 text-xs mt-3">{t('type_note')}</p>
    </div>
  );
}
