import Link from 'next/link';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

function statusBadge(last: string | null, next: string | null) {
  const today = new Date().toISOString().slice(0, 10);
  const soon = new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10);
  if (!last) return <span className="badge badge-gray">No record</span>;
  if (next && next < today) return <span className="badge badge-red">Overdue</span>;
  if (next && next <= soon) return <span className="badge badge-yellow">Due soon</span>;
  return <span className="badge badge-green">OK</span>;
}

export default async function RoomDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: room } = await supabase
    .from('rooms')
    .select('*, units(id, name)')
    .eq('id', id)
    .single();
  if (!room) redirect('/condos');
  const unit = room.units as { id: number; name: string } | null;

  const { data: appliances } = await supabase
    .from('appliances')
    .select('*, service_records(service_date, next_service_date)')
    .eq('room_id', id)
    .order('type');

  const rows = (appliances || []).map((a) => {
    const recs = (a.service_records as { service_date: string; next_service_date: string | null }[]) || [];
    const last = recs.map((r) => r.service_date).sort().at(-1) ?? null;
    const next = recs.map((r) => r.next_service_date).filter(Boolean).sort().at(-1) ?? null;
    return { ...a, last, next };
  });

  return (
    <div className="container-page">
      <div className="text-sm text-gray-500 mb-2">
        <Link href="/condos" style={{ color: '#6b7280' }}>Condos</Link> ›{' '}
        <Link href={`/units/${unit?.id}`} style={{ color: '#6b7280' }}>{unit?.name}</Link> › {room.name}
      </div>
      <div className="flex items-center justify-between mb-5 flex-wrap gap-2">
        <div>
          <h1 className="text-2xl font-bold">{room.name}</h1>
          <div className="text-gray-500 text-sm mt-1">in {unit?.name}{room.type === 'Common Area' ? ' · Common Area' : ''}</div>
        </div>
        <div className="flex gap-2">
          <Link href={`/rooms/${room.id}/edit`} className="btn btn-secondary">Edit Room</Link>
          <Link href={`/rooms/${room.id}/appliances/new`} className="btn btn-primary">+ Add Appliance</Link>
        </div>
      </div>

      {room.notes && (
        <div className="card" style={{ background: '#fffbeb', border: '1px solid #fde68a', color: '#92400e', padding: '0.85rem 1rem' }}>
          📝 {room.notes}
        </div>
      )}

      <div className="card !p-0">
        <div className="px-6 py-4 border-b border-gray-100">
          <h2 className="font-semibold">Appliances <span className="badge badge-blue">{rows.length}</span></h2>
        </div>
        {rows.length === 0 ? (
          <div className="text-center text-gray-500 py-12">
            <p>No appliances in this room yet.</p>
            <Link href={`/rooms/${room.id}/appliances/new`} className="btn btn-primary mt-4">+ Add First Appliance</Link>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data">
              <thead><tr><th>Type</th><th>Brand / Model</th><th>Last Service</th><th>Next Service</th><th></th></tr></thead>
              <tbody>
                {rows.map((a) => (
                  <tr key={a.id}>
                    <td className="font-medium">{a.type}</td>
                    <td className="text-gray-500 text-sm">{[a.brand, a.model].filter(Boolean).join(' ') || '—'}</td>
                    <td>{a.last || '—'}</td>
                    <td>{statusBadge(a.last, a.next)} {a.next || ''}</td>
                    <td>
                      <div className="flex gap-2">
                        <Link href={`/appliances/${a.id}`} className="btn btn-sm btn-secondary">History</Link>
                        <Link href={`/appliances/${a.id}/service/new`} className="btn btn-sm btn-green">+ Service</Link>
                        <Link href={`/appliances/${a.id}/edit`} className="btn btn-sm btn-secondary">Edit</Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
