import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { getT } from '@/lib/t';
import { parsePaging, pagerLabels } from '@/lib/paging';
import TablePager from '@/components/TablePager';

function actionBadge(a: string, t: (key: string) => string) {
  if (a === 'created') return <span className="badge badge-green">{t('act_created')}</span>;
  if (a === 'edited') return <span className="badge badge-yellow">{t('act_edited')}</span>;
  if (a === 'deleted') return <span className="badge badge-red">{t('act_deleted')}</span>;
  return <span className="badge badge-gray">{a}</span>;
}

export default async function ActivityPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string; perPage?: string }>;
}) {
  const sp = await searchParams;
  const q = sp.q;
  const { t } = await getT();
  const supabase = await createClient();
  const { page, perPage, from, to } = parsePaging(sp);

  let query = supabase
    .from('audit_log')
    .select('*', { count: 'exact' })
    .order('id', { ascending: false });
  if (q) query = query.or(`username.ilike.%${q}%,entity_type.ilike.%${q}%,entity_name.ilike.%${q}%,action.ilike.%${q}%`);
  const { data: logs, count } = await query.range(from, to);

  return (
    <div className="container-page">
      <h1 className="text-2xl font-bold mb-5">{t('activity_log')}</h1>

      <form method="get" className="flex gap-2 mb-5">
        <input name="q" defaultValue={q || ''} placeholder={t('search_activity')} className="input flex-1" />
        <button className="btn btn-secondary">{t('search')}</button>
        {q && <Link href="/activity" className="btn btn-secondary">{t('clear')}</Link>}
      </form>

      <div className="card !p-0">
        {!logs || logs.length === 0 ? (
          <div className="text-center text-gray-500 py-12">{t('no_activity')}</div>
        ) : (
          <div className="table-wrap">
            <table className="data">
              <thead><tr><th>{t('col_when')}</th><th>{t('col_who')}</th><th>{t('col_action_log')}</th><th>{t('col_logtype')}</th><th>{t('col_item')}</th><th>{t('col_detail')}</th></tr></thead>
              <tbody>
                {logs.map((l) => (
                  <tr key={l.id}>
                    <td className="whitespace-nowrap text-gray-500 text-xs">{new Date(l.created_at).toLocaleString()}</td>
                    <td className="font-medium">{l.username}</td>
                    <td>{actionBadge(l.action, t)}</td>
                    <td className="text-gray-500">{l.entity_type}</td>
                    <td>{l.entity_name || '—'}</td>
                    <td className="text-gray-500 text-sm">{l.detail || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <TablePager total={count ?? 0} page={page} perPage={perPage} labels={pagerLabels(t)} />
          </div>
        )}
      </div>
      <p className="text-gray-400 text-xs mt-3">{t('activity_footer')}</p>
    </div>
  );
}
