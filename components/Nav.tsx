import Link from 'next/link';
import { logout } from '@/app/(app)/actions';
import { getT } from '@/lib/t';

type Props = {
  displayName: string;
  isAdmin: boolean;
};

export default async function Nav({ displayName, isAdmin }: Props) {
  const { t, lang } = await getT();
  return (
    <nav
      className="flex items-center flex-wrap gap-x-6 gap-y-2 px-6 py-2 text-white"
      style={{ background: '#1e3a5f', minHeight: 56 }}
    >
      <span className="font-bold text-[1.05rem] whitespace-nowrap mr-2">{t('brand')}</span>
      <Link href="/" prefetch={false} className="text-white/80 hover:text-white text-sm font-medium">{t('nav_dashboard')}</Link>
      <Link href="/service/upcoming" prefetch={false} className="text-white/80 hover:text-white text-sm font-medium">{t('nav_upcoming')}</Link>
      <Link href="/history" prefetch={false} className="text-white/80 hover:text-white text-sm font-medium">{t('nav_history')}</Link>
      <Link href="/condos" prefetch={false} className="text-white/80 hover:text-white text-sm font-medium">{t('nav_condos')}</Link>
      {isAdmin && (
        <>
          <Link href="/appliance-types" prefetch={false} className="text-white/80 hover:text-white text-sm font-medium">{t('nav_appliances')}</Link>
          <Link href="/users" prefetch={false} className="text-white/80 hover:text-white text-sm font-medium">{t('nav_users')}</Link>
        </>
      )}
      <Link href="/activity" prefetch={false} className="text-white/80 hover:text-white text-sm font-medium">{t('nav_activity')}</Link>
      <div className="ml-auto flex items-center gap-4 whitespace-nowrap">
        <span className="text-sm">
          {/* Plain <a> = full page reload, so the language switch always takes effect immediately */}
          <a href="/lang/zh" style={{ color: lang === 'zh' ? '#fff' : 'rgba(255,255,255,0.6)', fontWeight: lang === 'zh' ? 700 : 400 }}>中文</a>
          <span className="text-white/40 mx-1">|</span>
          <a href="/lang/en" style={{ color: lang === 'en' ? '#fff' : 'rgba(255,255,255,0.6)', fontWeight: lang === 'en' ? 700 : 400 }}>EN</a>
        </span>
        <Link href="/account/password" className="text-sm">👤 {displayName}</Link>
        <form action={logout}>
          <button type="submit" className="text-white text-xs px-3 py-1 rounded-md border-none cursor-pointer" style={{ background: 'rgba(255,255,255,0.15)' }}>
            {t('logout')}
          </button>
        </form>
      </div>
    </nav>
  );
}
