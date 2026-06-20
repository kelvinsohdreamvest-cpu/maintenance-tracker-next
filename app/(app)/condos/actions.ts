'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { audit } from '@/lib/audit';

export async function createCondo(formData: FormData) {
  const name = String(formData.get('name') || '').trim();
  const notes = String(formData.get('notes') || '').trim() || null;
  if (!name) redirect('/condos/new?error=1');

  const supabase = await createClient();
  const { data, error } = await supabase
    .from('condos')
    .insert({ name, notes })
    .select('id')
    .single();
  if (error) redirect('/condos/new?error=1');

  await audit('created', 'condo', name, 'Condo created');
  revalidatePath('/condos');
  redirect(`/condos/${data.id}`);
}

export async function updateCondo(id: number, formData: FormData) {
  const name = String(formData.get('name') || '').trim();
  const notes = String(formData.get('notes') || '').trim() || null;
  if (!name) redirect(`/condos/${id}/edit?error=1`);

  const supabase = await createClient();
  await supabase.from('condos').update({ name, notes }).eq('id', id);
  await audit('edited', 'condo', name, `Condo #${id} updated`);
  revalidatePath('/condos');
  revalidatePath(`/condos/${id}`);
  redirect(`/condos/${id}`);
}

export async function deleteCondo(id: number, name: string) {
  const supabase = await createClient();
  await supabase.from('condos').delete().eq('id', id);
  await audit('deleted', 'condo', name, `Condo #${id} and all its units deleted`);
  revalidatePath('/condos');
  redirect('/condos');
}
