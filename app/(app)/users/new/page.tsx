import Link from 'next/link';
import { requireAdmin } from '@/lib/requireAdmin';
import { createUser } from '../actions';

export default async function NewUserPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  await requireAdmin();
  const { error } = await searchParams;

  return (
    <div className="container-page" style={{ maxWidth: 560 }}>
      <div className="text-sm text-gray-500 mb-2">
        <Link href="/users" style={{ color: '#6b7280' }}>Users</Link> › New User
      </div>
      <h1 className="text-2xl font-bold mb-6">Add User</h1>
      <div className="card">
        {error === 'req' && <div className="bg-red-100 text-red-600 border border-red-200 rounded-lg px-3 py-2 text-sm mb-4">Email and password are required.</div>}
        {error === 'exists' && <div className="bg-red-100 text-red-600 border border-red-200 rounded-lg px-3 py-2 text-sm mb-4">That email already exists.</div>}
        <form action={createUser}>
          <div className="mb-4">
            <label className="label">Email *</label>
            <input type="email" name="email" required placeholder="e.g. jenny@company.com" className="input" />
          </div>
          <div className="mb-4">
            <label className="label">Full Name</label>
            <input name="full_name" placeholder="e.g. Jenny Lee" className="input" />
          </div>
          <div className="mb-4">
            <label className="label">Role</label>
            <select name="role" className="input" defaultValue="staff">
              <option value="staff">Staff (can edit data)</option>
              <option value="admin">Admin (can manage users)</option>
            </select>
          </div>
          <div className="mb-4">
            <label className="label">Password *</label>
            <input name="password" required placeholder="Set a password" className="input" />
          </div>
          <div className="flex gap-3">
            <button type="submit" className="btn btn-primary">Add User</button>
            <Link href="/users" className="btn btn-secondary">Cancel</Link>
          </div>
        </form>
      </div>
    </div>
  );
}
