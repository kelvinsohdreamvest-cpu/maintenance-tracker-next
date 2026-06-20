import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';

export default async function CondosPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const supabase = await createClient();

  let query = supabase
    .from('condos')
    .select('id, name, notes, units(count)')
    .order('name');
  if (q) query = query.ilike('name', `%${q}%`);
  const { data: condos } = await query;

  return (
    <div className="container-page">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Condos</h1>
        <Link href="/condos/new" className="btn btn-primary">+ Add Condo</Link>
      </div>

      <form method="get" className="flex gap-2 mb-5">
        <input name="q" defaultValue={q || ''} placeholder="Search condo name..." className="input flex-1" />
        <button className="btn btn-secondary">Search</button>
        {q && <Link href="/condos" className="btn btn-secondary">Clear</Link>}
      </form>

      <div className="card !p-0">
        {!condos || condos.length === 0 ? (
          <div className="text-center text-gray-500 py-12">
            <p>No condos yet.</p>
            <Link href="/condos/new" className="btn btn-primary mt-4">+ Add First Condo</Link>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data">
              <thead>
                <tr>
                  <th>Condo Name</th>
                  <th>Units</th>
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
                      <td><span className="badge badge-blue">{unitCount} units</span></td>
                      <td>
                        <div className="flex gap-2">
                          <Link href={`/condos/${c.id}`} className="btn btn-sm btn-secondary">Open</Link>
                          <Link href={`/condos/${c.id}/edit`} className="btn btn-sm btn-secondary">Edit</Link>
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
