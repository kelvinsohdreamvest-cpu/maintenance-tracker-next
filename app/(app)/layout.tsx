import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import Nav from '@/components/Nav';

// Render fresh every request so the language cookie is always respected
// (prevents the cached/stale-language flicker on reload & navigation).
export const dynamic = 'force-dynamic';

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: profile } = await supabase
    .from('profiles')
    .select('username, full_name, role')
    .eq('id', user.id)
    .single();

  const displayName = profile?.full_name || profile?.username || user.email || 'User';
  const isAdmin = profile?.role === 'admin';

  return (
    <>
      <Nav displayName={displayName} isAdmin={isAdmin} />
      {children}
    </>
  );
}
