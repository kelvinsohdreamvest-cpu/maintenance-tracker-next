import Link from 'next/link';
import { getT } from '@/lib/t';
import { changePassword } from './actions';

export default async function ChangePasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; done?: string }>;
}) {
  const { t } = await getT();
  const { error, done } = await searchParams;

  return (
    <div className="container-page" style={{ maxWidth: 480 }}>
      <h1 className="text-2xl font-bold mb-6">{t('change_my_password')}</h1>
      <div className="card">
        {done && <div className="rounded-lg px-3 py-2 text-sm mb-4" style={{ background: '#dcfce7', color: '#15803d', border: '1px solid #bbf7d0' }}>{t('pwd_changed_ok')}</div>}
        {error === 'short' && <div className="bg-red-100 text-red-600 border border-red-200 rounded-lg px-3 py-2 text-sm mb-4">{t('err_pwd_short')}</div>}
        {error === 'fail' && <div className="bg-red-100 text-red-600 border border-red-200 rounded-lg px-3 py-2 text-sm mb-4">{t('err_pwd_fail')}</div>}
        <form action={changePassword}>
          <div className="mb-4">
            <label className="label">{t('new_password')}</label>
            <input type="password" name="new_password" required className="input" />
          </div>
          <div className="flex gap-3">
            <button type="submit" className="btn btn-primary">{t('change_password_btn')}</button>
            <Link href="/" className="btn btn-secondary">{t('back')}</Link>
          </div>
        </form>
      </div>
    </div>
  );
}
