import Link from 'next/link';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { requireAdmin } from '@/lib/requireAdmin';
import { updateUser } from '../../actions';

export default async function EditUserPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const supabase = await createClient();
  const { data: u } = await supabase.from('profiles').select('*').eq('id', id).single();
  if (!u) redirect('/users');

  return (
    <div className="container-page" style={{ maxWidth: 560 }}>
      <div className="text-sm text-gray-500 mb-2">
        <Link href="/users" style={{ color: '#6b7280' }}>Users</Link> › Edit User
      </div>
      <h1 className="text-2xl font-bold mb-6">Edit User</h1>
      <div className="card">
        <form action={updateUser.bind(null, u.id)}>
          <div className="mb-4">
            <label className="label">Username</label>
            <input value={u.username || ''} disabled className="input" style={{ background: '#f3f4f6', color: '#6b7280' }} />
          </div>
          <div className="mb-4">
            <label className="label">Full Name</label>
            <input name="full_name" defaultValue={u.full_name || ''} className="input" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="label">Role</label>
              <select name="role" className="input" defaultValue={u.role}>
                <option value="staff">Staff (can edit data)</option>
                <option value="admin">Admin (can manage users)</option>
              </select>
            </div>
            <div>
              <label className="label">Status</label>
              <select name="active" className="input" defaultValue={u.active ? '1' : ''}>
                <option value="1">Active</option>
                <option value="">Disabled</option>
              </select>
            </div>
          </div>
          <div className="mb-4">
            <label className="label">New Password (leave blank to keep current)</label>
            <input name="password" placeholder="Leave blank to keep unchanged" className="input" />
          </div>
          <div className="flex gap-3">
            <button type="submit" className="btn btn-primary">Save Changes</button>
            <Link href="/users" className="btn btn-secondary">Cancel</Link>
          </div>
        </form>
      </div>
    </div>
  );
}
