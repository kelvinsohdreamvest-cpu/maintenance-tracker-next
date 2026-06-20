'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { audit } from '@/lib/audit';

function fields(formData: FormData) {
  const costRaw = String(formData.get('cost') || '').trim();
  return {
    service_date: String(formData.get('service_date') || '').trim(),
    next_service_date: String(formData.get('next_service_date') || '').trim() || null,
    issue: String(formData.get('issue') || '').trim() || null,
    action_taken: String(formData.get('action_taken') || '').trim() || null,
    technician: String(formData.get('technician') || '').trim() || null,
    cost: costRaw ? parseFloat(costRaw) : null,
    notes: String(formData.get('notes') || '').trim() || null,
  };
}

export async function createService(applianceId: number, formData: FormData) {
  const f = fields(formData);
  if (!f.service_date) redirect(`/appliances/${applianceId}/service/new?error=1`);

  const supabase = await createClient();
  const { data: appliance } = await supabase.from('appliances').select('type').eq('id', applianceId).single();
  await supabase.from('service_records').insert({ ...f, appliance_id: applianceId });
  await audit('created', 'service record', `${appliance?.type ?? 'Appliance'} on ${f.service_date}`, f.issue || f.action_taken || 'Service logged');
  revalidatePath(`/appliances/${applianceId}`);
  redirect(`/appliances/${applianceId}`);
}

export async function updateService(id: number, applianceId: number, formData: FormData) {
  const f = fields(formData);
  if (!f.service_date) redirect(`/service/${id}/edit?error=1`);

  const supabase = await createClient();
  await supabase.from('service_records').update(f).eq('id', id);
  await audit('edited', 'service record', `Record on ${f.service_date}`, `Service record #${id} updated`);
  revalidatePath(`/appliances/${applianceId}`);
  redirect(`/appliances/${applianceId}`);
}

export async function deleteService(id: number, applianceId: number, date: string) {
  const supabase = await createClient();
  await supabase.from('service_records').delete().eq('id', id);
  await audit('deleted', 'service record', `Record on ${date}`, `Service record #${id} deleted`);
  revalidatePath(`/appliances/${applianceId}`);
  redirect(`/appliances/${applianceId}`);
}
