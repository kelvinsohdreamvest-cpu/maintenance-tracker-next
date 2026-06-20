'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { audit } from '@/lib/audit';

function fields(formData: FormData) {
  return {
    name: String(formData.get('name') || '').trim(),
    block: String(formData.get('block') || '').trim() || null,
    owner_name: String(formData.get('owner_name') || '').trim() || null,
    owner_behavior: String(formData.get('owner_behavior') || '').trim() || null,
    notes: String(formData.get('notes') || '').trim() || null,
  };
}

export async function createUnit(condoId: number, formData: FormData) {
  const f = fields(formData);
  if (!f.name) redirect(`/condos/${condoId}/units/new?error=1`);

  const supabase = await createClient();
  await supabase.from('units').insert({ ...f, condo_id: condoId });
  await audit('created', 'unit', f.name, `Added to condo #${condoId}`);
  revalidatePath(`/condos/${condoId}`);
  redirect(`/condos/${condoId}`);
}

export async function updateUnit(id: number, condoId: number, formData: FormData) {
  const f = fields(formData);
  if (!f.name) redirect(`/units/${id}/edit?error=1`);

  const supabase = await createClient();
  await supabase.from('units').update(f).eq('id', id);
  await audit('edited', 'unit', f.name, `Unit #${id} updated`);
  revalidatePath(`/units/${id}`);
  revalidatePath(`/condos/${condoId}`);
  redirect(`/units/${id}`);
}

export async function deleteUnit(id: number, condoId: number, name: string) {
  const supabase = await createClient();
  await supabase.from('units').delete().eq('id', id);
  await audit('deleted', 'unit', name, `Unit #${id} and its rooms/appliances deleted`);
  revalidatePath(`/condos/${condoId}`);
  redirect(`/condos/${condoId}`);
}
