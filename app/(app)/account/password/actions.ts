'use server';

import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { audit } from '@/lib/audit';

export async function changePassword(formData: FormData) {
  const newPassword = String(formData.get('new_password') || '');
  if (newPassword.length < 6) redirect('/account/password?error=short');

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password: newPassword });
  if (error) redirect('/account/password?error=fail');

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (user) await audit('edited', 'user', user.email ?? 'me', 'Changed own password');
  redirect('/account/password?done=1');
}
