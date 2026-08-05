import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { getT } from '@/lib/t';
import { parsePaging, pagerLabels } from '@/lib/paging';
import TablePager from '@/components/TablePager';
import HistoryFilterBar from '@/components/HistoryFilterBar';

type Row = {
  id: number;
  service_date: string;
  issue: string | null;
  action_taken: string | null;
  technician: string | null;
  cost: number | null;
  appliance_id: number;
  appliances: {
    type: string;
    rooms: { name: string; units: { name: string; condos: { name: string } | null } | null } | null;
  } | null;
};

export default async function HistoryPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string; to?: string; building?: string; type?: string; page?: string; perPage?: string }>;
}) {
  const sp = await searchParams;
  const { t } = await getT();
  const supabase = await createClient();
  const { page, perPage, from, to } = parsePaging(sp);

  let query = supabase
    .from('service_records')
    .select(
      'id, service_date, issue, action_taken, technician, cost, appliance_id, appliances!inner(type, rooms!inner(name, units!inner(name, condos!inner(name))))',
      { count: 'exact' }
    )
    .order('service_date', { ascending: false })
    .order('id', { ascending: false });

  if (sp.from) query = query.gte('service_date', sp.from);
  if (sp.to) query = query.lte('service_date', sp.to);
  if (sp.type) query = query.eq('appliances.type', sp.type);
  if (sp.building) query = query.eq('appliances.rooms.units.condos.name', sp.building);

  const { data, count } = await query.range(from, to);
  const rows = (data || []) as unknown as Row[];

  const [{ data: condos }, { data: types }] = await Promise.all([
    supabase.from('condos').select('name').order('name'),
    supabase.from('appliance_types').select('name').order('name'),
  ]);

  const exportParams = new URLSearchParams();
  (['from', 'to', 'building', 'type'] as const).forEach((k) => { if (sp[k]) exportParams.set(k, sp[k]!); });
  const exportQs = exportParams.toString();
  const exportHref = '/history/export' + (exportQs ? `?${exportQs}` : '');

  return (
    <div className="container-page">
      <div className="flex items-center justify-between mb-5 flex-wrap gap-2">
        <h1 className="text-2xl font-bold">{t('hist_title')}</h1>
        <a href={exportHref} className="btn btn-secondary">⬇ {t('download_csv')}</a>
      </div>

      <HistoryFilterBar
        condos={(condos || []).map((c) => c.name)}
        types={(types || []).map((ty) => ty.name)}
        current={{ from: sp.from || '', to: sp.to || '', building: sp.building || '', type: sp.type || '' }}
        labels={{
          from: t('filter_from'),
          to: t('filter_to'),
          building: t('filter_building'),
          type: t('col_type'),
          all: t('opt_all'),
          reset: t('clear'),
        }}
      />

      <div className="card !p-0">
        <div className="px-6 py-4 border-b border-gray-100">
          <h2 className="font-semibold">{count ?? 0} {t('items_suffix')}</h2>
        </div>
        {(count ?? 0) === 0 ? (
          <div className="text-center text-gray-500 py-10">{t('no_service_records')}</div>
        ) : (
          <div className="table-wrap">
            <table className="data">
              <thead>
                <tr>
                  <th>{t('col_service_date')}</th>
                  <th>{t('col_location')}</th>
                  <th>{t('col_appliance')}</th>
                  <th>{t('col_issue')}</th>
                  <th>{t('col_action')}</th>
                  <th>{t('col_technician')}</th>
                  <th>{t('col_cost')}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => {
                  const room = r.appliances?.rooms ?? null;
                  const unit = room?.units ?? null;
                  const condo = unit?.condos ?? null;
                  const loc = [condo?.name, unit?.name, room?.name].filter(Boolean).join(' › ') || '—';
                  return (
                    <tr key={r.id}>
                      <td className="whitespace-nowrap">{r.service_date}</td>
                      <td className="text-gray-500 text-sm">{loc}</td>
                      <td>
                        <Link href={`/appliances/${r.appliance_id}`} className="font-medium" style={{ color: '#2563eb' }}>{r.appliances?.type || '—'}</Link>
                      </td>
                      <td className="text-gray-600 text-sm">{r.issue || '—'}</td>
                      <td className="text-gray-600 text-sm">{r.action_taken || '—'}</td>
                      <td className="text-gray-500">{r.technician || '—'}</td>
                      <td className="whitespace-nowrap">{r.cost != null ? `RM ${Number(r.cost).toFixed(2)}` : '—'}</td>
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
