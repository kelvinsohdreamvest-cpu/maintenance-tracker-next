import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

// Use in admin-only pages/actions. Returns the user id, or redirects away.
export async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');
  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single();
  if (profile?.role !== 'admin') redirect('/');
  return user.id;
}
