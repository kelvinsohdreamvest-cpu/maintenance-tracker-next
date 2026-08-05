import Link from 'next/link';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { requireAdmin } from '@/lib/requireAdmin';
import { getT } from '@/lib/t';
import { updateUser } from '../../actions';

export default async function EditUserPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { t } = await getT();
  const { id } = await params;
  const supabase = await createClient();
  const { data: u } = await supabase.from('profiles').select('*').eq('id', id).single();
  if (!u) redirect('/users');
  const admin = createAdminClient();
  const { data: authUser } = await admin.auth.admin.getUserById(id);
  const email = authUser?.user?.email || u.username || '';

  return (
    <div className="container-page" style={{ maxWidth: 560 }}>
      <div className="text-sm text-gray-500 mb-2">
        <Link href="/users" style={{ color: '#6b7280' }}>{t('users')}</Link> › Edit User
      </div>
      <h1 className="text-2xl font-bold mb-6">{t('edit_user')}</h1>
      <div className="card">
        <form action={updateUser.bind(null, u.id)}>
          <div className="mb-4">
            <label className="label">{t('email')}</label>
            <input value={email} disabled className="input" style={{ background: '#f3f4f6', color: '#6b7280' }} />
            <p className="text-gray-400 text-xs mt-1">{t('email_login_hint')}</p>
          </div>
          <div className="mb-4">
            <label className="label">{t('full_name')}</label>
            <input name="full_name" defaultValue={u.full_name || ''} className="input" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="label">{t('role')}</label>
              <select name="role" className="input" defaultValue={u.role}>
                <option value="staff">{t('role_staff_opt')}</option>
                <option value="admin">{t('role_admin_opt')}</option>
              </select>
            </div>
            <div>
              <label className="label">{t('status')}</label>
              <select name="active" className="input" defaultValue={u.active ? '1' : ''}>
                <option value="1">{t('status_active_opt')}</option>
                <option value="">{t('status_disabled_opt')}</option>
              </select>
            </div>
          </div>
          <div className="mb-4">
            <label className="label">{t('pwd_new_optional')}</label>
            <input name="password" placeholder="Leave blank to keep unchanged" className="input" />
          </div>
          <div className="flex gap-3">
            <button type="submit" className="btn btn-primary">{t('save_changes')}</button>
            <Link href="/users" className="btn btn-secondary">{t('cancel')}</Link>
          </div>
        </form>
      </div>
    </div>
  );
}
