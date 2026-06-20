'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { audit } from '@/lib/audit';

function fields(formData: FormData) {
  return {
    type: String(formData.get('type') || '').trim(),
    brand: String(formData.get('brand') || '').trim() || null,
    model: String(formData.get('model') || '').trim() || null,
    purchased_date: String(formData.get('purchased_date') || '').trim() || null,
    notes: String(formData.get('notes') || '').trim() || null,
  };
}

export async function createAppliance(roomId: number, formData: FormData) {
  const f = fields(formData);
  if (!f.type) redirect(`/rooms/${roomId}/appliances/new?error=1`);

  const supabase = await createClient();
  await supabase.from('appliances').insert({ ...f, room_id: roomId });
  await audit('created', 'appliance', f.brand ? `${f.type} (${f.brand})` : f.type, `Added to room #${roomId}`);
  revalidatePath(`/rooms/${roomId}`);
  redirect(`/rooms/${roomId}`);
}

export async function updateAppliance(id: number, roomId: number, formData: FormData) {
  const f = fields(formData);
  if (!f.type) redirect(`/appliances/${id}/edit?error=1`);

  const supabase = await createClient();
  await supabase.from('appliances').update(f).eq('id', id);
  await audit('edited', 'appliance', f.brand ? `${f.type} (${f.brand})` : f.type, `Appliance #${id} updated`);
  revalidatePath(`/appliances/${id}`);
  revalidatePath(`/rooms/${roomId}`);
  redirect(`/appliances/${id}`);
}

export async function deleteAppliance(id: number, roomId: number, label: string) {
  const supabase = await createClient();
  await supabase.from('appliances').delete().eq('id', id);
  await audit('deleted', 'appliance', label, `Appliance #${id} and its records deleted`);
  revalidatePath(`/rooms/${roomId}`);
  redirect(`/rooms/${roomId}`);
}
