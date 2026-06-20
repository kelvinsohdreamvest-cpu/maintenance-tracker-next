import Link from 'next/link';
import { logout } from '@/app/(app)/actions';

type Props = {
  displayName: string;
  isAdmin: boolean;
};

export default function Nav({ displayName, isAdmin }: Props) {
  return (
    <nav
      className="flex items-center flex-wrap gap-x-6 gap-y-2 px-6 py-2 text-white"
      style={{ background: '#1e3a5f', minHeight: 56 }}
    >
      <span className="font-bold text-[1.05rem] whitespace-nowrap mr-2">🏠 Maintenance Tracker</span>
      <Link href="/" className="text-white/80 hover:text-white text-sm font-medium">Dashboard</Link>
      <Link href="/condos" className="text-white/80 hover:text-white text-sm font-medium">Condos</Link>
      <Link href="/activity" className="text-white/80 hover:text-white text-sm font-medium">Activity Log</Link>
      {isAdmin && (
        <>
          <Link href="/appliance-types" className="text-white/80 hover:text-white text-sm font-medium">Appliance Types</Link>
          <Link href="/users" className="text-white/80 hover:text-white text-sm font-medium">Users</Link>
        </>
      )}
      <div className="ml-auto flex items-center gap-4 whitespace-nowrap">
        <span className="text-sm">👤 {displayName}</span>
        <form action={logout}>
          <button
            type="submit"
            className="text-white text-xs px-3 py-1 rounded-md border-none cursor-pointer"
            style={{ background: 'rgba(255,255,255,0.15)' }}
          >
            Logout
          </button>
        </form>
      </div>
    </nav>
  );
}
