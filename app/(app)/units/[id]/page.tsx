import Link from 'next/link';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { deleteRoom } from '@/app/(app)/rooms/actions';
import { getT } from '@/lib/t';
import { parsePaging, pagerLabels } from '@/lib/paging';
import TablePager from '@/components/TablePager';

export default async function UnitDetailPage({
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

  const { data: unit } = await supabase
    .from('units')
    .select('*, condos(id, name)')
    .eq('id', id)
    .single();
  if (!unit) redirect('/condos');
  const condo = unit.condos as { id: number; name: string } | null;

  const { data: rooms, count } = await supabase
    .from('rooms')
    .select('*, appliances(count)', { count: 'exact' })
    .eq('unit_id', id)
    .order('name')
    .range(from, to);

  return (
    <div className="container-page">
      <div className="text-sm text-gray-500 mb-2">
        <Link href="/condos" style={{ color: '#6b7280' }}>{t('condos')}</Link> ›{' '}
        <Link href={`/condos/${condo?.id}`} style={{ color: '#6b7280' }}>{condo?.name}</Link> › {unit.name}
      </div>
      <div className="flex items-center justify-between mb-5 flex-wrap gap-2">
        <div>
          <h1 className="text-2xl font-bold">
            {unit.name}
          </h1>
          {(unit.owner_name || unit.owner_behavior) && (
            <div className="text-sm mt-1">
              {t('owner_label')} <strong>{unit.owner_name || '—'}</strong>{' '}
              {unit.owner_behavior && <span className="text-gray-500">({t('behavior_' + unit.owner_behavior)})</span>}
            </div>
          )}
        </div>
        <div className="flex gap-2">
          <Link href={`/units/${unit.id}/edit`} className="btn btn-secondary">{t('edit_unit')}</Link>
          <Link href={`/units/${unit.id}/rooms/new`} className="btn btn-primary">{t('add_room')}</Link>
        </div>
      </div>

      {unit.notes && (
        <div className="card" style={{ background: '#fffbeb', border: '1px solid #fde68a', color: '#92400e', padding: '0.85rem 1rem' }}>
          📝 {unit.notes}
        </div>
      )}

      <div className="card !p-0">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="font-semibold">{t('rooms_heading')} <span className="badge badge-blue">{count ?? 0}</span></h2>
          <Link href={`/units/${unit.id}/rooms/new`} className="btn btn-sm btn-primary">{t('add_room')}</Link>
        </div>
        {!rooms || rooms.length === 0 ? (
          <div className="text-center text-gray-500 py-12">
            <p>{t('no_rooms')}</p>
            <Link href={`/units/${unit.id}/rooms/new`} className="btn btn-primary mt-4">{t('add_first_room')}</Link>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data">
              <thead><tr><th>{t('col_room_name')}</th><th>{t('type')}</th><th>{t('appliances_heading')}</th><th></th></tr></thead>
              <tbody>
                {rooms.map((r) => {
                  const ac = (r.appliances as { count: number }[])?.[0]?.count ?? 0;
                  return (
                    <tr key={r.id}>
                      <td><Link href={`/rooms/${r.id}`} className="font-medium" style={{ color: '#2563eb' }}>{r.name}</Link></td>
                      <td className="text-gray-500 text-sm">{r.type === 'Common Area' ? t('room_type_common') : t('room_type_normal')}</td>
                      <td><span className="badge badge-blue">{ac} {t('items_suffix')}</span></td>
                      <td>
                        <div className="flex gap-2">
                          <Link href={`/rooms/${r.id}`} className="btn btn-sm btn-secondary">{t('view')}</Link>
                          <Link href={`/rooms/${r.id}/edit`} className="btn btn-sm btn-secondary">{t('edit')}</Link>
                          <form action={deleteRoom.bind(null, r.id, Number(id), r.name)}>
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
        )}
      </div>
    </div>
  );
}
