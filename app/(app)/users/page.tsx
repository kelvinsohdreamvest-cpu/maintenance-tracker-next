import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { requireAdmin } from '@/lib/requireAdmin';

export default async function UsersPage() {
  await requireAdmin();
  const supabase = await createClient();
  const { data: users } = await supabase
    .from('profiles')
    .select('id, username, full_name, role, active')
    .order('username');

  return (
    <div className="container-page">
      <div className="flex items-center justify-between mb-5">
        <h1 className="text-2xl font-bold">Users</h1>
        <Link href="/users/new" className="btn btn-primary">+ Add User</Link>
      </div>
      <div className="card !p-0">
        <div className="table-wrap">
          <table className="data">
            <thead><tr><th>Username</th><th>Full Name</th><th>Role</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {(users || []).map((u) => (
                <tr key={u.id}>
                  <td className="font-medium">{u.username}</td>
                  <td>{u.full_name || '—'}</td>
                  <td>{u.role === 'admin' ? <span className="badge badge-blue">admin</span> : <span className="badge badge-gray">staff</span>}</td>
                  <td>{u.active ? <span className="badge badge-green">active</span> : <span className="badge badge-red">disabled</span>}</td>
                  <td><Link href={`/users/${u.id}/edit`} className="btn btn-sm btn-secondary">Edit</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
