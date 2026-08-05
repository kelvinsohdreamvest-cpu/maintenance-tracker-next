'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { createAdminClient } from '@/lib/supabase/admin';
import { requireAdmin } from '@/lib/requireAdmin';
import { audit } from '@/lib/audit';

export async function createUser(formData: FormData) {
  await requireAdmin();
  const email = String(formData.get('email') || '').trim();
  const password = String(formData.get('password') || '');
  const full_name = String(formData.get('full_name') || '').trim() || null;
  const role = String(formData.get('role') || 'staff') === 'admin' ? 'admin' : 'staff';
  if (!email || !password) redirect('/users/new?error=req');

  const admin = createAdminClient();
  const { data, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name, username: email, role },
  });
  if (error) redirect('/users/new?error=exists');

  // Ensure the profile reflects the chosen role/name (trigger already created the row).
  // Store the full email as username so nothing shows a truncated identity.
  await admin.from('profiles').update({ role, full_name, username: email }).eq('id', data.user.id);
  await audit('created', 'user', email, `New ${role} account`);
  revalidatePath('/users');
  redirect('/users');
}

export async function updateUser(id: string, formData: FormData) {
  await requireAdmin();
  const full_name = String(formData.get('full_name') || '').trim() || null;
  const role = String(formData.get('role') || 'staff') === 'admin' ? 'admin' : 'staff';
  const active = String(formData.get('active') || '') === '1';
  const password = String(formData.get('password') || '');

  const admin = createAdminClient();
  await admin.from('profiles').update({ full_name, role, active }).eq('id', id);
  if (password.trim()) {
    await admin.auth.admin.updateUserById(id, { password });
  }
  const { data: prof } = await admin.from('profiles').select('username').eq('id', id).single();
  await audit('edited', 'user', prof?.username ?? id, `Account updated${password.trim() ? ' (password changed)' : ''}`);
  revalidatePath('/users');
  redirect('/users');
}
