import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';

function actionBadge(a: string) {
  if (a === 'created') return <span className="badge badge-green">created</span>;
  if (a === 'edited') return <span className="badge badge-yellow">edited</span>;
  if (a === 'deleted') return <span className="badge badge-red">deleted</span>;
  return <span className="badge badge-gray">{a}</span>;
}

export default async function ActivityPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const supabase = await createClient();

  let query = supabase
    .from('audit_log')
    .select('*')
    .order('id', { ascending: false })
    .limit(300);
  if (q) query = query.or(`username.ilike.%${q}%,entity_type.ilike.%${q}%,entity_name.ilike.%${q}%,action.ilike.%${q}%`);
  const { data: logs } = await query;

  return (
    <div className="container-page">
      <h1 className="text-2xl font-bold mb-5">Activity Log</h1>

      <form method="get" className="flex gap-2 mb-5">
        <input name="q" defaultValue={q || ''} placeholder="Search by person, action, or item..." className="input flex-1" />
        <button className="btn btn-secondary">Search</button>
        {q && <Link href="/activity" className="btn btn-secondary">Clear</Link>}
      </form>

      <div className="card !p-0">
        {!logs || logs.length === 0 ? (
          <div className="text-center text-gray-500 py-12">No activity recorded yet.</div>
        ) : (
          <div className="table-wrap">
            <table className="data">
              <thead><tr><th>When</th><th>Who</th><th>Action</th><th>Type</th><th>Item</th><th>Detail</th></tr></thead>
              <tbody>
                {logs.map((l) => (
                  <tr key={l.id}>
                    <td className="whitespace-nowrap text-gray-500 text-xs">{new Date(l.created_at).toLocaleString()}</td>
                    <td className="font-medium">{l.username}</td>
                    <td>{actionBadge(l.action)}</td>
                    <td className="text-gray-500">{l.entity_type}</td>
                    <td>{l.entity_name || '—'}</td>
                    <td className="text-gray-500 text-sm">{l.detail || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <p className="text-gray-400 text-xs mt-3">Showing the most recent 300 entries.</p>
    </div>
  );
}
