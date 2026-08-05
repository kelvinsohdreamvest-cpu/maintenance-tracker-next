import Link from 'next/link';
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
  searchParams: Promise<{ error?: string; page?: string; perPage?: string; sort?: string; dir?: string }>;
}) {
  await requireAdmin();
  const { t } = await getT();
  const sp = await searchParams;
  const { error } = sp;
  const supabase = await createClient();
  const { page, perPage, from, to } = parsePaging(sp);

  const sortKey = (['type', 'inuse', 'interval'].includes(sp.sort || '') ? sp.sort : 'type') as
    | 'type'
    | 'inuse'
    | 'interval';
  const dir = sp.dir === 'desc' ? 'desc' : 'asc';

  // Small table — fetch all, count each type, then sort/paginate in memory
  // (sorting by the computed "in use" count can't be done in the DB query).
  const { data: types } = await supabase.from('appliance_types').select('*');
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

  const sorted = (types || [])
    .map((ty) => ({ ty, n: counts.get(ty.name) || 0 }))
    .sort((a, b) => {
      let cmp: number;
      if (sortKey === 'inuse') cmp = a.n - b.n;
      else if (sortKey === 'interval') cmp = (a.ty.default_interval_days ?? 0) - (b.ty.default_interval_days ?? 0);
      else cmp = a.ty.name.localeCompare(b.ty.name);
      if (cmp === 0 && sortKey !== 'type') cmp = a.ty.name.localeCompare(b.ty.name); // stable tiebreak
      return dir === 'asc' ? cmp : -cmp;
    });
  const total = sorted.length;
  const pageRows = sorted.slice(from, to + 1);

  const sortHref = (col: string) => {
    const params = new URLSearchParams();
    if (sp.perPage) params.set('perPage', sp.perPage);
    params.set('sort', col);
    params.set('dir', sortKey === col && dir === 'asc' ? 'desc' : 'asc');
    return '/appliance-types?' + params.toString();
  };
  const arrow = (col: string) => (sortKey === col ? (dir === 'asc' ? ' ▲' : ' ▼') : '');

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
      <h1 className="text-2xl font-bold mb-5">{t('nav_appliances')}</h1>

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
            <thead><tr>
              <th><Link href={sortHref('type')} className="hover:underline" style={{ color: 'inherit' }}>{t('col_type')}{arrow('type')}</Link></th>
              <th><Link href={sortHref('inuse')} className="hover:underline" style={{ color: 'inherit' }}>{t('in_use')}{arrow('inuse')}</Link></th>
              <th><Link href={sortHref('interval')} className="hover:underline" style={{ color: 'inherit' }}>{t('col_default_interval')}{arrow('interval')}</Link></th>
              <th></th>
            </tr></thead>
            <tbody>
              {pageRows.map(({ ty, n }) => {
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
          <TablePager total={total} page={page} perPage={perPage} labels={pagerLabels(t)} />
        </div>
      </div>
      <p className="text-gray-400 text-xs mt-3">{t('type_note')}</p>
      <p className="text-gray-400 text-xs mt-1">{t('interval_note')}</p>
    </div>
  );
}
