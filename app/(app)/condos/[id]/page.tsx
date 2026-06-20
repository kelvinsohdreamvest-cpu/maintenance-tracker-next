import Link from 'next/link';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

const BEHAVIOR: Record<string, { label: string; cls: string }> = {
  Casual: { label: '😎 Casual', cls: 'badge-blue' },
  Cooperative: { label: '👍 Cooperative', cls: 'badge-green' },
  Strict: { label: '🤐 Strict', cls: 'badge-yellow' },
  Difficult: { label: '😤 Difficult', cls: 'badge-red' },
  'Not Contacted': { label: '❓ Not Contacted', cls: 'badge-gray' },
};

export default async function CondoDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ q?: string }>;
}) {
  const { id } = await params;
  const { q } = await searchParams;
  const supabase = await createClient();

  const { data: condo } = await supabase.from('condos').select('*').eq('id', id).single();
  if (!condo) redirect('/condos');

  let query = supabase
    .from('units')
    .select('*, rooms(count)')
    .eq('condo_id', id)
    .order('block')
    .order('name');
  if (q) query = query.or(`name.ilike.%${q}%,block.ilike.%${q}%,owner_name.ilike.%${q}%`);
  const { data: units } = await query;

  return (
    <div className="container-page">
      <div className="text-sm text-gray-500 mb-2">
        <Link href="/condos" style={{ color: '#6b7280' }}>Condos</Link> › {condo.name}
      </div>
      <div className="flex items-center justify-between mb-5 flex-wrap gap-2">
        <div>
          <h1 className="text-2xl font-bold">{condo.name}</h1>
          {condo.notes && <div className="text-gray-500 text-sm mt-1">{condo.notes}</div>}
        </div>
        <div className="flex gap-2">
          <Link href={`/condos/${condo.id}/edit`} className="btn btn-secondary">Edit Condo</Link>
          <Link href={`/condos/${condo.id}/units/new`} className="btn btn-primary">+ Add Unit</Link>
        </div>
      </div>

      <form method="get" className="flex gap-2 mb-5">
        <input name="q" defaultValue={q || ''} placeholder="Search unit, block, owner..." className="input flex-1" />
        <button className="btn btn-secondary">Search</button>
        {q && <Link href={`/condos/${condo.id}`} className="btn btn-secondary">Clear</Link>}
      </form>

      <div className="card !p-0">
        {!units || units.length === 0 ? (
          <div className="text-center text-gray-500 py-12">
            <p>No units in this condo yet.</p>
            <Link href={`/condos/${condo.id}/units/new`} className="btn btn-primary mt-4">+ Add First Unit</Link>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data">
              <thead>
                <tr>
                  <th>Block</th><th>Unit</th><th>Owner</th><th>Behavior</th><th>Rooms</th><th></th>
                </tr>
              </thead>
              <tbody>
                {units.map((u) => {
                  const roomCount = (u.rooms as { count: number }[])?.[0]?.count ?? 0;
                  const b = u.owner_behavior ? BEHAVIOR[u.owner_behavior] : null;
                  return (
                    <tr key={u.id}>
                      <td>{u.block || '—'}</td>
                      <td><Link href={`/units/${u.id}`} className="font-medium" style={{ color: '#2563eb' }}>{u.name}</Link></td>
                      <td className="text-gray-500 text-sm">{u.owner_name || '—'}</td>
                      <td>{b ? <span className={`badge ${b.cls}`}>{b.label}</span> : '—'}</td>
                      <td><span className="badge badge-blue">{roomCount} rooms</span></td>
                      <td>
                        <div className="flex gap-2">
                          <Link href={`/units/${u.id}`} className="btn btn-sm btn-secondary">View</Link>
                          <Link href={`/units/${u.id}/edit`} className="btn btn-sm btn-secondary">Edit</Link>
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
