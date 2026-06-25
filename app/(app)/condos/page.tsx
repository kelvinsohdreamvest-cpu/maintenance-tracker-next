import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { getT } from '@/lib/t';
import { parsePaging, pagerLabels } from '@/lib/paging';
import TablePager from '@/components/TablePager';

export default async function CondosPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string; perPage?: string }>;
}) {
  const sp = await searchParams;
  const q = sp.q;
  const supabase = await createClient();
  const { t } = await getT();
  const { page, perPage, from, to } = parsePaging(sp);

  let query = supabase
    .from('condos')
    .select('id, name, notes, units(count)', { count: 'exact' })
    .order('name');
  if (q) query = query.ilike('name', `%${q}%`);
  const { data: condos, count } = await query.range(from, to);

  return (
    <div className="container-page">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">{t('condos')}</h1>
        <Link href="/condos/new" className="btn btn-primary">{t('add_condo')}</Link>
      </div>

      <form method="get" className="flex gap-2 mb-5">
        <input name="q" defaultValue={q || ''} placeholder={t('search_condo')} className="input flex-1" />
        <button className="btn btn-secondary">{t('search')}</button>
        {q && <Link href="/condos" className="btn btn-secondary">{t('clear')}</Link>}
      </form>

      <div className="card !p-0">
        {!condos || condos.length === 0 ? (
          <div className="text-center text-gray-500 py-12">
            <p>{t('no_condos')}</p>
            <Link href="/condos/new" className="btn btn-primary mt-4">{t('add_first_condo')}</Link>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data">
              <thead>
                <tr>
                  <th>{t('condo_name')}</th>
                  <th>{t('col_units')}</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {condos.map((c) => {
                  const unitCount = (c.units as { count: number }[])?.[0]?.count ?? 0;
                  return (
                    <tr key={c.id}>
                      <td>
                        <Link href={`/condos/${c.id}`} className="font-semibold text-[0.95rem]" style={{ color: '#2563eb' }}>
                          {c.name}
                        </Link>
                      </td>
                      <td><span className="badge badge-blue">{unitCount} {t('units_suffix')}</span></td>
                      <td>
                        <div className="flex gap-2">
                          <Link href={`/condos/${c.id}`} className="btn btn-sm btn-secondary">{t('open')}</Link>
                          <Link href={`/condos/${c.id}/edit`} className="btn btn-sm btn-secondary">{t('edit')}</Link>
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
