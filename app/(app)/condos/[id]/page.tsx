import Link from 'next/link';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { getT } from '@/lib/t';
import { parsePaging, pagerLabels } from '@/lib/paging';
import TablePager from '@/components/TablePager';

const BEHAVIOR: Record<string, { cls: string }> = {
  Casual: { cls: 'badge-blue' },
  Cooperative: { cls: 'badge-green' },
  Strict: { cls: 'badge-yellow' },
  Difficult: { cls: 'badge-red' },
  'Not Contacted': { cls: 'badge-gray' },
};

export default async function CondoDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ q?: string; page?: string; perPage?: string }>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  const q = sp.q;
  const supabase = await createClient();
  const { t } = await getT();
  const { page, perPage, from, to } = parsePaging(sp);

  const { data: condo } = await supabase.from('condos').select('*').eq('id', id).single();
  if (!condo) redirect('/condos');

  let query = supabase
    .from('units')
    .select('*, rooms(count)', { count: 'exact' })
    .eq('condo_id', id)
    .order('name');
  if (q) query = query.or(`name.ilike.%${q}%,owner_name.ilike.%${q}%`);
  const { data: units, count } = await query.range(from, to);

  return (
    <div className="container-page">
      <div className="text-sm text-gray-500 mb-2">
        <Link href="/condos" style={{ color: '#6b7280' }}>{t('condos')}</Link> › {condo.name}
      </div>
      <div className="flex items-center justify-between mb-5 flex-wrap gap-2">
        <div>
          <h1 className="text-2xl font-bold">{condo.name}</h1>
          {condo.notes && <div className="text-gray-500 text-sm mt-1">{condo.notes}</div>}
        </div>
        <div className="flex gap-2">
          <Link href={`/condos/${condo.id}/edit`} className="btn btn-secondary">{t('edit_condo')}</Link>
          <Link href={`/condos/${condo.id}/units/new`} className="btn btn-primary">{t('add_unit')}</Link>
        </div>
      </div>

      <form method="get" className="flex gap-2 mb-5">
        <input name="q" defaultValue={q || ''} placeholder={t('search_unit')} className="input flex-1" />
        <button className="btn btn-secondary">{t('search')}</button>
        {q && <Link href={`/condos/${condo.id}`} className="btn btn-secondary">{t('clear')}</Link>}
      </form>

      <div className="card !p-0">
        {!units || units.length === 0 ? (
          <div className="text-center text-gray-500 py-12">
            <p>{t('no_units')}</p>
            <Link href={`/condos/${condo.id}/units/new`} className="btn btn-primary mt-4">{t('add_first_unit')}</Link>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data">
              <thead>
                <tr>
                  <th>{t('col_unit')}</th><th>{t('col_owner')}</th><th>{t('col_behavior')}</th><th>{t('col_rooms')}</th><th></th>
                </tr>
              </thead>
              <tbody>
                {units.map((u) => {
                  const roomCount = (u.rooms as { count: number }[])?.[0]?.count ?? 0;
                  const b = u.owner_behavior ? BEHAVIOR[u.owner_behavior] : null;
                  return (
                    <tr key={u.id}>
                      <td><Link href={`/units/${u.id}`} className="font-medium" style={{ color: '#2563eb' }}>{u.name}</Link></td>
                      <td className="text-gray-500 text-sm">{u.owner_name || '—'}</td>
                      <td>{b ? <span className={`badge ${b.cls}`}>{t('behavior_' + u.owner_behavior)}</span> : '—'}</td>
                      <td><span className="badge badge-blue">{roomCount} {t('rooms_suffix')}</span></td>
                      <td>
                        <div className="flex gap-2">
                          <Link href={`/units/${u.id}`} className="btn btn-sm btn-secondary">{t('view')}</Link>
                          <Link href={`/units/${u.id}/edit`} className="btn btn-sm btn-secondary">{t('edit')}</Link>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <TablePager total={count ?? 0} page={page} perPage={perPage} labels={pagerLabels(t)} />
          </div>
        )}
      </div>
    </div>
  );
}
