import Link from 'next/link';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { deleteRoom } from '@/app/(app)/rooms/actions';

const BEHAVIOR_LABEL: Record<string, string> = {
  Casual: '😎 Casual', Cooperative: '👍 Cooperative', Strict: '🤐 Strict',
  Difficult: '😤 Difficult', 'Not Contacted': '❓ Not Contacted',
};

export default async function UnitDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: unit } = await supabase
    .from('units')
    .select('*, condos(id, name)')
    .eq('id', id)
    .single();
  if (!unit) redirect('/condos');
  const condo = unit.condos as { id: number; name: string } | null;

  const { data: rooms } = await supabase
    .from('rooms')
    .select('*, appliances(count)')
    .eq('unit_id', id)
    .order('name');

  return (
    <div className="container-page">
      <div className="text-sm text-gray-500 mb-2">
        <Link href="/condos" style={{ color: '#6b7280' }}>Condos</Link> ›{' '}
        <Link href={`/condos/${condo?.id}`} style={{ color: '#6b7280' }}>{condo?.name}</Link> › {unit.name}
      </div>
      <div className="flex items-center justify-between mb-5 flex-wrap gap-2">
        <div>
          <h1 className="text-2xl font-bold">
            {unit.name}{unit.block && <span className="text-base text-gray-500 font-normal ml-2">{unit.block}</span>}
          </h1>
          {(unit.owner_name || unit.owner_behavior) && (
            <div className="text-sm mt-1">
              Owner: <strong>{unit.owner_name || '—'}</strong>{' '}
              {unit.owner_behavior && <span className="text-gray-500">({BEHAVIOR_LABEL[unit.owner_behavior] || unit.owner_behavior})</span>}
            </div>
          )}
        </div>
        <div className="flex gap-2">
          <Link href={`/units/${unit.id}/edit`} className="btn btn-secondary">Edit Unit</Link>
          <Link href={`/units/${unit.id}/rooms/new`} className="btn btn-primary">+ Add Room</Link>
        </div>
      </div>

      {unit.notes && (
        <div className="card" style={{ background: '#fffbeb', border: '1px solid #fde68a', color: '#92400e', padding: '0.85rem 1rem' }}>
          📝 {unit.notes}
        </div>
      )}

      <div className="card !p-0">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="font-semibold">Rooms <span className="badge badge-blue">{rooms?.length ?? 0}</span></h2>
          <Link href={`/units/${unit.id}/rooms/new`} className="btn btn-sm btn-primary">+ Add Room</Link>
        </div>
        {!rooms || rooms.length === 0 ? (
          <div className="text-center text-gray-500 py-12">
            <p>No rooms added yet.</p>
            <Link href={`/units/${unit.id}/rooms/new`} className="btn btn-primary mt-4">+ Add First Room</Link>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data">
              <thead><tr><th>Room Name</th><th>Type</th><th>Appliances</th><th></th></tr></thead>
              <tbody>
                {rooms.map((r) => {
                  const ac = (r.appliances as { count: number }[])?.[0]?.count ?? 0;
                  return (
                    <tr key={r.id}>
                      <td><Link href={`/rooms/${r.id}`} className="font-medium" style={{ color: '#2563eb' }}>{r.name}</Link></td>
                      <td className="text-gray-500 text-sm">{r.type === 'Common Area' ? 'Common Area' : 'Normal'}</td>
                      <td><span className="badge badge-blue">{ac} items</span></td>
                      <td>
                        <div className="flex gap-2">
                          <Link href={`/rooms/${r.id}`} className="btn btn-sm btn-secondary">View</Link>
                          <Link href={`/rooms/${r.id}/edit`} className="btn btn-sm btn-secondary">Edit</Link>
                          <form action={deleteRoom.bind(null, r.id, Number(id), r.name)}>
                            <button className="btn btn-sm btn-danger">Delete</button>
                          </form>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
