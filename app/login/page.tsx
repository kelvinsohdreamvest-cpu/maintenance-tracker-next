import Link from 'next/link';
import { login } from './actions';
import { getT } from '@/lib/t';

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const { t, lang } = await getT();

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: '#1e3a5f' }}>
      <div className="bg-white rounded-2xl shadow-2xl p-10 w-full max-w-sm">
        <div className="text-center text-2xl font-bold mb-1">{t('brand')}</div>
        <div className="text-center text-gray-500 text-sm mb-7">{t('login_subtitle')}</div>

        {error && (
          <div className="bg-red-100 text-red-600 border border-red-200 rounded-lg px-3 py-2 text-sm mb-4">
            {t('err_login')}
          </div>
        )}

        <form action={login}>
          <label className="label">{t('email')}</label>
          <input type="email" name="email" autoFocus required className="input mb-4" />
          <label className="label">{t('password')}</label>
          <input type="password" name="password" required className="input mb-5" />
          <button type="submit" className="btn btn-primary w-full">{t('login_btn')}</button>
        </form>

        <div className="text-center mt-5 text-sm">
          <Link href="/lang/zh" style={{ color: lang === 'zh' ? '#2563eb' : '#9ca3af', fontWeight: lang === 'zh' ? 600 : 400 }}>中文</Link>
          <span className="text-gray-300 mx-1">|</span>
          <Link href="/lang/en" style={{ color: lang === 'en' ? '#2563eb' : '#9ca3af', fontWeight: lang === 'en' ? 600 : 400 }}>EN</Link>
        </div>
      </div>
    </div>
  );
}
