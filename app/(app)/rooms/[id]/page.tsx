import Link from 'next/link';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { getT } from '@/lib/t';
import { effectiveNextDue, serviceStatus, type ServiceStatus } from '@/lib/serviceSchedule';
import { parsePaging, pagerLabels } from '@/lib/paging';
import TablePager from '@/components/TablePager';

function statusBadge(status: ServiceStatus, t: (key: string) => string) {
  if (status === 'no-date') return <span className="badge badge-gray">{t('st_no_record')}</span>;
  if (status === 'overdue') return <span className="badge badge-red">{t('st_overdue')}</span>;
  if (status === 'due-soon') return <span className="badge badge-yellow">{t('st_due_soon')}</span>;
  return <span className="badge badge-green">{t('st_ok')}</span>;
}

export default async function RoomDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ page?: string; perPage?: string }>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  const supabase = await createClient();
  const { t } = await getT();
  const { page, perPage, from, to } = parsePaging(sp);

  const { data: room } = await supabase
    .from('rooms')
    .select('*, units(id, name)')
    .eq('id', id)
    .single();
  if (!room) redirect('/condos');
  const unit = room.units as { id: number; name: string } | null;

  const { data: appliances, count } = await supabase
    .from('appliances')
    .select('*, service_records(service_date, next_service_date)', { count: 'exact' })
    .eq('room_id', id)
    .order('type')
    .range(from, to);

  const { data: typeRows } = await supabase
    .from('appliance_types')
    .select('name, default_interval_days');
  const intervalByType = new Map((typeRows || []).map((r) => [r.name, r.default_interval_days as number]));
  const today = new Date().toISOString().slice(0, 10);

  const rows = (appliances || []).map((a) => {
    const recs = (a.service_records as { service_date: string; next_service_date: string | null }[]) || [];
    const due = effectiveNextDue({
      purchasedDate: a.purchased_date,
      createdAt: a.created_at,
      records: recs,
      intervalDays: intervalByType.get(a.type) ?? 365,
    });
    return { ...a, last: due.lastService, next: due.nextDue, status: serviceStatus(due.nextDue, today) };
  });

  return (
    <div className="container-page">
      <div className="text-sm text-gray-500 mb-2">
        <Link href="/condos" style={{ color: '#6b7280' }}>{t('condos')}</Link> ›{' '}
        <Link href={`/units/${unit?.id}`} style={{ color: '#6b7280' }}>{unit?.name}</Link> › {room.name}
      </div>
      <div className="flex items-center justify-between mb-5 flex-wrap gap-2">
        <div>
          <h1 className="text-2xl font-bold">{room.name}</h1>
          <div className="text-gray-500 text-sm mt-1">{t('in_word')} {unit?.name}{room.type === 'Common Area' ? ' · Common Area' : ''}</div>
        </div>
        <div className="flex gap-2">
          <Link href={`/rooms/${room.id}/edit`} className="btn btn-secondary">{t('edit_room')}</Link>
          <Link href={`/rooms/${room.id}/appliances/new`} className="btn btn-primary">{t('add_appliance')}</Link>
        </div>
      </div>

      {room.notes && (
        <div className="card" style={{ background: '#fffbeb', border: '1px solid #fde68a', color: '#92400e', padding: '0.85rem 1rem' }}>
          📝 {room.notes}
        </div>
      )}

      <div className="card !p-0">
        <div className="px-6 py-4 border-b border-gray-100">
          <h2 className="font-semibold">{t('appliances_heading')} <span className="badge badge-blue">{count ?? 0}</span></h2>
        </div>
        {(count ?? 0) === 0 ? (
          <div className="text-center text-gray-500 py-12">
            <p>{t('no_appliances')}</p>
            <Link href={`/rooms/${room.id}/appliances/new`} className="btn btn-primary mt-4">{t('add_first_appliance')}</Link>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data">
              <thead><tr><th>{t('col_type')}</th><th>{t('col_brand_model')}</th><th>{t('col_last_service')}</th><th>{t('col_next_service')}</th><th></th></tr></thead>
              <tbody>
                {rows.map((a) => (
                  <tr key={a.id}>
                    <td className="font-medium">{a.type}</td>
                    <td className="text-gray-500 text-sm">{[a.brand, a.model].filter(Boolean).join(' ') || '—'}</td>
                    <td>{a.last || '—'}</td>
                    <td>{statusBadge(a.status, t)} {a.next || ''}</td>
                    <td>
                      <div className="flex gap-2">
                        <Link href={`/appliances/${a.id}`} className="btn btn-sm btn-secondary">{t('history')}</Link>
                        <Link href={`/appliances/${a.id}/service/new`} className="btn btn-sm btn-green">{t('add_service')}</Link>
                        <Link href={`/appliances/${a.id}/edit`} className="btn btn-sm btn-secondary">{t('edit')}</Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <TablePager total={count ?? 0} page={page} perPage={perPage} labels={pagerLabels(t)} />
          </div>
        )}
      </div>
    </div>
  );
}
