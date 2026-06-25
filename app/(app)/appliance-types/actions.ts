'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { requireAdmin } from '@/lib/requireAdmin';
import { audit } from '@/lib/audit';

export async function addType(formData: FormData) {
  await requireAdmin();
  const name = String(formData.get('name') || '').trim();
  if (!name) redirect('/appliance-types');

  const supabase = await createClient();
  const { data: exists } = await supabase.from('appliance_types').select('id').ilike('name', name).maybeSingle();
  if (exists) redirect('/appliance-types?error=exists');

  const { data: max } = await supabase.from('appliance_types').select('sort_order').order('sort_order', { ascending: false }).limit(1).maybeSingle();
  await supabase.from('appliance_types').insert({ name, sort_order: (max?.sort_order ?? 0) + 1 });
  await audit('created', 'appliance type', name, 'New appliance type added');
  revalidatePath('/appliance-types');
  redirect('/appliance-types');
}

export async function updateType(id: number, formData: FormData) {
  await requireAdmin();
  const name = String(formData.get('name') || '').trim();
  const days = parseInt(String(formData.get('days') || ''), 10);
  if (!name || !Number.isFinite(days) || days < 0) redirect('/appliance-types');

  const supabase = await createClient();
  const { data: current } = await supabase.from('appliance_types').select('name').eq('id', id).single();
  const oldName = current?.name;

  // Name must stay unique (case-insensitive), ignoring this row.
  const { data: clash } = await supabase
    .from('appliance_types')
    .select('id')
    .ilike('name', name)
    .neq('id', id)
    .maybeSingle();
  if (clash) redirect('/appliance-types?error=exists');

  await supabase.from('appliance_types').update({ name, default_interval_days: days }).eq('id', id);

  // Appliances store the type as text — propagate a rename so they follow along.
  if (oldName && oldName !== name) {
    await supabase.from('appliances').update({ type: name }).eq('type', oldName);
  }

  await audit('edited', 'appliance type', name, `Updated (interval ${days}d)${oldName && oldName !== name ? `, renamed from ${oldName}` : ''}`);
  revalidatePath('/appliance-types');
  redirect('/appliance-types');
}

export async function deleteType(id: number, name: string) {
  await requireAdmin();
  const supabase = await createClient();
  await supabase.from('appliance_types').delete().eq('id', id);
  await audit('deleted', 'appliance type', name, 'Removed from dropdown');
  revalidatePath('/appliance-types');
  redirect('/appliance-types');
}
