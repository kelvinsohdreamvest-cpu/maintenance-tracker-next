import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { requireAdmin } from '@/lib/requireAdmin';
import { getT } from '@/lib/t';

export default async function UsersPage() {
  await requireAdmin();
  const { t } = await getT();
  const supabase = await createClient();
  const { data: users } = await supabase
    .from('profiles')
    .select('id, username, full_name, role, active')
    .order('username');

  return (
    <div className="container-page">
      <div className="flex items-center justify-between mb-5">
        <h1 className="text-2xl font-bold">{t('users')}</h1>
        <Link href="/users/new" className="btn btn-primary">{t('add_user')}</Link>
      </div>
      <div className="card !p-0">
        <div className="table-wrap">
          <table className="data">
            <thead><tr><th>{t('col_username')}</th><th>{t('col_full_name')}</th><th>{t('col_role')}</th><th>{t('col_status')}</th><th></th></tr></thead>
            <tbody>
              {(users || []).map((u) => (
                <tr key={u.id}>
                  <td className="font-medium">{u.username}</td>
                  <td>{u.full_name || '—'}</td>
                  <td>{u.role === 'admin' ? <span className="badge badge-blue">{t('role_admin')}</span> : <span className="badge badge-gray">{t('role_staff')}</span>}</td>
                  <td>{u.active ? <span className="badge badge-green">{t('status_active')}</span> : <span className="badge badge-red">{t('status_disabled')}</span>}</td>
                  <td><Link href={`/users/${u.id}/edit`} className="btn btn-sm btn-secondary">{t('edit')}</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
