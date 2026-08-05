import Link from 'next/link';
import { requireAdmin } from '@/lib/requireAdmin';
import { getT } from '@/lib/t';
import { createUser } from '../actions';

export default async function NewUserPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  await requireAdmin();
  const { t } = await getT();
  const { error } = await searchParams;

  return (
    <div className="container-page" style={{ maxWidth: 560 }}>
      <div className="text-sm text-gray-500 mb-2">
        <Link href="/users" style={{ color: '#6b7280' }}>{t('users')}</Link> › New User
      </div>
      <h1 className="text-2xl font-bold mb-6">{t('add_user_h1')}</h1>
      <div className="card">
        {error === 'req' && <div className="bg-red-100 text-red-600 border border-red-200 rounded-lg px-3 py-2 text-sm mb-4">{t('err_user_req')}</div>}
        {error === 'exists' && <div className="bg-red-100 text-red-600 border border-red-200 rounded-lg px-3 py-2 text-sm mb-4">{t('err_user_exists')}</div>}
        <form action={createUser}>
          <div className="mb-4">
            <label className="label">{t('email_req')}</label>
            <input type="email" name="email" required placeholder="e.g. jenny@company.com" className="input" />
            <p className="text-gray-400 text-xs mt-1">{t('email_login_hint')}</p>
          </div>
          <div className="mb-4">
            <label className="label">{t('full_name')} <span className="text-gray-400 font-normal">({t('optional')})</span></label>
            <input name="full_name" placeholder="e.g. Jenny Lee" className="input" />
          </div>
          <div className="mb-4">
            <label className="label">{t('role')}</label>
            <select name="role" className="input" defaultValue="staff">
              <option value="staff">{t('role_staff_opt')}</option>
              <option value="admin">{t('role_admin_opt')}</option>
            </select>
          </div>
          <div className="mb-4">
            <label className="label">{t('password_req')}</label>
            <input name="password" required placeholder="Set a password" className="input" />
          </div>
          <div className="flex gap-3">
            <button type="submit" className="btn btn-primary">{t('add_user_h1')}</button>
            <Link href="/users" className="btn btn-secondary">{t('cancel')}</Link>
          </div>
        </form>
      </div>
    </div>
  );
}
