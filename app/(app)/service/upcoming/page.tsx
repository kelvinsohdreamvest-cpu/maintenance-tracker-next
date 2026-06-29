import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { getT } from '@/lib/t';
import { getUpcoming } from '@/lib/upcoming';
import type { ServiceStatus } from '@/lib/serviceSchedule';
import { parsePaging, pagerLabels } from '@/lib/paging';
import UpcomingFilterBar from '@/components/UpcomingFilterBar';
import TablePager from '@/components/TablePager';

const dueColor = (status: string) =>
  status === 'overdue' ? 'badge-red' : status === 'due-soon' ? 'badge-yellow' : 'badge-green';

export default async function UpcomingServicePage({
  searchParams,
}: {
  searchParams: Promise<{ building?: string; type?: string; status?: string; due?: string; page?: string; perPage?: string }>;
}) {
  const sp = await searchParams;
  const { t } = await getT();
  const supabase = await createClient();
  const { page, perPage, from, to } = parsePaging(sp);

  const status = (['overdue', 'due-soon', 'ok'].includes(sp.status || '') ? sp.status : undefined) as
    | ServiceStatus
    | undefined;
  const dueWithinDays = sp.due && /^\d+$/.test(sp.due) ? parseInt(sp.due, 10) : undefined;

  const allRows = await getUpcoming({
    building: sp.building || undefined,
    type: sp.type || undefined,
    status,
    dueWithinDays,
  });
  const total = allRows.length;
  const rows = allRows.slice(from, to + 1);

  // CSV export link carries the current filters (but not pagination).
  const exportParams = new URLSearchParams();
  if (sp.building) exportParams.set('building', sp.building);
  if (sp.type) exportParams.set('type', sp.type);
  if (sp.status) exportParams.set('status', sp.status);
  if (sp.due) exportParams.set('due', sp.due);
  const exportQs = exportParams.toString();
  const exportHref = '/service/upcoming/export' + (exportQs ? `?${exportQs}` : '');

  const [{ data: condos }, { data: types }] = await Promise.all([
    supabase.from('condos').select('name').order('name'),
    supabase.from('appliance_types').select('name').order('sort_order'),
  ]);

  return (
    <div className="container-page">
      <div className="flex items-center justify-between mb-5 flex-wrap gap-2">
        <h1 className="text-2xl font-bold">{t('dash_upcoming')}</h1>
        <div className="flex gap-2">
          <a href={exportHref} className="btn btn-secondary">⬇ {t('download_csv')}</a>
          <Link href="/" className="btn btn-secondary">{t('nav_dashboard')}</Link>
        </div>
      </div>

      <UpcomingFilterBar
        condos={(condos || []).map((c) => c.name)}
        types={(types || []).map((ty) => ty.name)}
        current={{
          building: sp.building || '',
          type: sp.type || '',
          status: sp.status || '',
          due: sp.due || '',
        }}
        labels={{
          building: t('filter_building'),
          type: t('col_type'),
          status: t('filter_status'),
          dueWithin: t('filter_due_within'),
          all: t('opt_all'),
          overdue: t('st_overdue'),
          dueSoon: t('st_due_soon'),
          ok: t('st_ok'),
          days: t('days_suffix'),
          year: t('opt_1year'),
          reset: t('clear'),
        }}
      />

      <div className="card !p-0">
        <div className="px-6 py-4 border-b border-gray-100">
          <h2 className="font-semibold">{total} {t('items_suffix')}</h2>
        </div>
        {total === 0 ? (
          <div className="text-center text-gray-500 py-10">{t('no_upcoming')}</div>
        ) : (
          <div className="table-wrap">
            <table className="data">
              <thead>
                <tr>
                  <th>{t('col_location')}</th>
                  <th>{t('col_appliance')}</th>
                  <th>{t('col_last_service')}</th>
                  <th>{t('col_issue')}</th>
                  <th>{t('col_next_service')}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td className="text-gray-500 text-sm">{r.location}</td>
                    <td>
                      <Link href={`/appliances/${r.id}`} className="font-medium" style={{ color: '#2563eb' }}>{r.type}</Link>
                    </td>
                    <td className="whitespace-nowrap text-gray-600">{r.lastService || '—'}</td>
                    <td className="text-gray-600 text-sm">{r.issue || '—'}</td>
                    <td className="whitespace-nowrap">
                      <span className={`badge ${dueColor(r.status)}`}>{r.nextDue}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <TablePager total={total} page={page} perPage={perPage} labels={pagerLabels(t)} />
          </div>
        )}
      </div>
    </div>
  );
}
