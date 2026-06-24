'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { audit } from '@/lib/audit';

export async function uploadAttachment(applianceId: number, formData: FormData) {
  const file = formData.get('file') as File | null;
  const kindRaw = String(formData.get('kind') || 'Receipt');
  const kind = kindRaw === 'Warranty Card' ? 'Warranty Card' : 'Receipt';
  if (!file || file.size === 0) redirect(`/appliances/${applianceId}`);

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const path = `${applianceId}/${Date.now()}-${safeName}`;

  const { error: upErr } = await supabase.storage
    .from('attachments')
    .upload(path, file, { contentType: file.type || undefined, upsert: false });
  if (upErr) redirect(`/appliances/${applianceId}?uploadError=1`);

  await supabase.from('attachments').insert({
    appliance_id: applianceId,
    kind,
    storage_path: path,
    original_name: file.name,
    mime_type: file.type || null,
    uploaded_by: user?.id ?? null,
  });
  await audit('created', 'attachment', `${kind} — ${file.name}`, `Uploaded to appliance #${applianceId}`);
  revalidatePath(`/appliances/${applianceId}`);
  redirect(`/appliances/${applianceId}`);
}

export async function deleteAttachment(
  attachmentId: number,
  applianceId: number,
  storagePath: string,
  label: string,
) {
  const supabase = await createClient();
  await supabase.storage.from('attachments').remove([storagePath]);
  await supabase.from('attachments').delete().eq('id', attachmentId);
  await audit('deleted', 'attachment', label, `Removed from appliance #${applianceId}`);
  revalidatePath(`/appliances/${applianceId}`);
  redirect(`/appliances/${applianceId}`);
}

// ── Service-record-level receipts ────────────────────────────────────────────
export async function uploadServiceAttachment(
  serviceRecordId: number,
  applianceId: number,
  formData: FormData,
) {
  const file = formData.get('file') as File | null;
  if (!file || file.size === 0) redirect(`/service/${serviceRecordId}/edit`);

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const path = `service/${serviceRecordId}/${Date.now()}-${safeName}`;

  const { error: upErr } = await supabase.storage
    .from('attachments')
    .upload(path, file, { contentType: file.type || undefined, upsert: false });
  if (upErr) redirect(`/service/${serviceRecordId}/edit?uploadError=1`);

  await supabase.from('attachments').insert({
    appliance_id: applianceId,
    service_record_id: serviceRecordId,
    kind: 'Service Receipt',
    storage_path: path,
    original_name: file.name,
    mime_type: file.type || null,
    uploaded_by: user?.id ?? null,
  });
  await audit('created', 'attachment', `Service Receipt — ${file.name}`, `Uploaded to service record #${serviceRecordId}`);
  revalidatePath(`/service/${serviceRecordId}/edit`);
  redirect(`/service/${serviceRecordId}/edit`);
}

export async function deleteServiceAttachment(
  attachmentId: number,
  serviceRecordId: number,
  storagePath: string,
  label: string,
) {
  const supabase = await createClient();
  await supabase.storage.from('attachments').remove([storagePath]);
  await supabase.from('attachments').delete().eq('id', attachmentId);
  await audit('deleted', 'attachment', label, `Removed from service record #${serviceRecordId}`);
  revalidatePath(`/service/${serviceRecordId}/edit`);
  redirect(`/service/${serviceRecordId}/edit`);
}
