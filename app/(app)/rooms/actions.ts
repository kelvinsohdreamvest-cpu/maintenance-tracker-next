'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { audit } from '@/lib/audit';

export async function createRoom(unitId: number, formData: FormData) {
  const name = String(formData.get('name') || '').trim();
  const type = String(formData.get('type') || 'Normal');
  const notes = String(formData.get('notes') || '').trim() || null;
  if (!name) redirect(`/units/${unitId}/rooms/new?error=1`);

  const supabase = await createClient();
  await supabase.from('rooms').insert({ unit_id: unitId, name, type, notes });
  await audit('created', 'room', name, `Added to unit #${unitId}`);
  revalidatePath(`/units/${unitId}`);
  redirect(`/units/${unitId}`);
}

export async function updateRoom(id: number, unitId: number, formData: FormData) {
  const name = String(formData.get('name') || '').trim();
  const type = String(formData.get('type') || 'Normal');
  const notes = String(formData.get('notes') || '').trim() || null;
  if (!name) redirect(`/rooms/${id}/edit?error=1`);

  const supabase = await createClient();
  await supabase.from('rooms').update({ name, type, notes }).eq('id', id);
  await audit('edited', 'room', name, `Room #${id} updated`);
  revalidatePath(`/rooms/${id}`);
  revalidatePath(`/units/${unitId}`);
  redirect(`/rooms/${id}`);
}

export async function deleteRoom(id: number, unitId: number, name: string) {
  const supabase = await createClient();
  await supabase.from('rooms').delete().eq('id', id);
  await audit('deleted', 'room', name, `Room #${id} and its appliances deleted`);
  revalidatePath(`/units/${unitId}`);
  redirect(`/units/${unitId}`);
}
