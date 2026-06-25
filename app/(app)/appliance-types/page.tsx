import { createClient } from '@/lib/supabase/server';
import { requireAdmin } from '@/lib/requireAdmin';
import { getT } from '@/lib/t';
import { parsePaging, pagerLabels } from '@/lib/paging';
import TablePager from '@/components/TablePager';
import EditApplianceTypeDialog from '@/components/EditApplianceTypeDialog';
import { addType, deleteType } from './actions';

export default async function ApplianceTypesPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; page?: string; perPage?: string }>;
}) {
  await requireAdmin();
  const { t } = await getT();
  const sp = await searchParams;
  const { error } = sp;
  const supabase = await createClient();
  const { page, perPage, from, to } = parsePaging(sp);

  const { data: types, count } = await supabase
    .from('appliance_types')
    .select('*', { count: 'exact' })
    .order('sort_order')
    .order('name')
    .range(from, to);
  // Exact per-type counts (a plain select('type') is capped at 1000 rows by PostgREST).
  const counts = new Map<string, number>();
  await Promise.all(
    (types || []).map(async (ty) => {
      const { count } = await supabase
        .from('appliances')
        .select('*', { count: 'exact', head: true })
        .eq('type', ty.name);
      counts.set(ty.name, count || 0);
    })
  );

  const editLabels = {
    edit: t('edit'),
    title: t('edit_type_title'),
    nameLabel: t('col_type'),
    intervalLabel: t('col_default_interval'),
    days: t('days_suffix'),
    save: t('save_btn'),
    cancel: t('cancel'),
  };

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
            <thead><tr><th>{t('col_type')}</th><th>{t('in_use')}</th><th>{t('col_default_interval')}</th><th></th></tr></thead>
            <tbody>
              {(types || []).map((ty) => {
                const n = counts.get(ty.name) || 0;
                return (
                  <tr key={ty.id}>
                    <td className="font-medium">{ty.name}</td>
                    <td>{n > 0 ? <span className="badge badge-blue">{n} {t('appliances_suffix')}</span> : <span className="text-gray-400">—</span>}</td>
                    <td>{ty.default_interval_days ?? 365} {t('days_suffix')}</td>
                    <td className="text-right">
                      <div className="flex gap-2 justify-end">
                        <EditApplianceTypeDialog
                          id={ty.id}
                          name={ty.name}
                          intervalDays={ty.default_interval_days ?? 365}
                          labels={editLabels}
                        />
                        <form action={deleteType.bind(null, ty.id, ty.name)} className="inline">
                          <button className="btn btn-sm btn-danger">{t('delete')}</button>
                        </form>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <TablePager total={count ?? 0} page={page} perPage={perPage} labels={pagerLabels(t)} />
        </div>
      </div>
      <p className="text-gray-400 text-xs mt-3">{t('type_note')}</p>
      <p className="text-gray-400 text-xs mt-1">{t('interval_note')}</p>
    </div>
  );
}
