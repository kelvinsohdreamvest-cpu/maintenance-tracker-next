import Link from 'next/link';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { updateService, deleteService } from '@/app/(app)/service/actions';
import { uploadServiceAttachment, deleteServiceAttachment } from '@/app/(app)/appliances/attachments-actions';
import ServiceFields from '@/components/ServiceFields';
import { getT } from '@/lib/t';

export default async function EditServicePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id } = await params;
  const { error } = await searchParams;
  const supabase = await createClient();
  const { data: record } = await supabase
    .from('service_records')
    .select('*, appliances(id, type)')
    .eq('id', id)
    .single();
  if (!record) redirect('/condos');
  const appliance = record.appliances as { id: number; type: string } | null;
  const today = new Date().toISOString().slice(0, 10);
  const { t } = await getT();

  const { data: at } = await supabase
    .from('appliance_types')
    .select('default_interval_days')
    .eq('name', appliance?.type ?? '')
    .maybeSingle();
  const intervalDays = at?.default_interval_days ?? 0;

  // Service receipts attached to this record.
  const { data: docs } = await supabase
    .from('attachments')
    .select('*')
    .eq('service_record_id', id)
    .order('id', { ascending: false });
  const paths = (docs || []).map((d) => d.storage_path);
  const signed = paths.length
    ? (await supabase.storage.from('attachments').createSignedUrls(paths, 3600)).data
    : [];
  const urlByPath = new Map((signed || []).map((s) => [s.path, s.signedUrl]));

  return (
    <div className="container-page" style={{ maxWidth: 620 }}>
      <div className="text-sm text-gray-500 mb-2">
        <Link href={`/appliances/${appliance?.id}`} style={{ color: '#6b7280' }}>{appliance?.type}</Link> › {t('edit_record')}
      </div>
      <h1 className="text-2xl font-bold mb-6">{t('edit_service_record')}</h1>
      <div className="card">
        {error && <div className="bg-red-100 text-red-600 border border-red-200 rounded-lg px-3 py-2 text-sm mb-4">{t('err_service_date')}</div>}
        <form action={updateService.bind(null, record.id, record.appliance_id)}>
          <ServiceFields record={record} today={today} intervalDays={intervalDays} />
          <div className="flex gap-3 mt-5">
            <button type="submit" className="btn btn-primary">{t('save_changes')}</button>
            <Link href={`/appliances/${appliance?.id}`} className="btn btn-secondary">{t('cancel')}</Link>
          </div>
        </form>
        <form action={deleteService.bind(null, record.id, record.appliance_id, record.service_date)} className="mt-3 pt-3 border-t border-gray-100">
          <button type="submit" className="btn btn-danger">{t('delete')}</button>
        </form>
      </div>

      {/* Service receipts for THIS service record */}
      <div className="card">
        <h2 className="font-semibold mb-3">{t('service_documents')} <span className="badge badge-blue">{docs?.length ?? 0}</span></h2>
        {!docs || docs.length === 0 ? (
          <p className="text-gray-400 text-sm mb-4">{t('no_service_docs')}</p>
        ) : (
          <div className="grid gap-4 mb-5" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))' }}>
            {docs.map((d) => {
              const url = urlByPath.get(d.storage_path) || '#';
              const isImg = (d.mime_type || '').startsWith('image/');
              const label = `Service Receipt — ${d.original_name}`;
              return (
                <div key={d.id} className="border border-gray-200 rounded-lg overflow-hidden">
                  <a href={url} target="_blank" rel="noreferrer">
                    {isImg ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={url} alt={d.original_name} style={{ width: '100%', height: 110, objectFit: 'cover', display: 'block' }} />
                    ) : (
                      <div style={{ height: 110 }} className="flex items-center justify-center bg-gray-100 text-4xl">📄</div>
                    )}
                  </a>
                  <div className="p-2">
                    <div className="text-xs text-gray-500 truncate" title={d.original_name}>{d.original_name}</div>
                    <div className="flex gap-1 mt-2">
                      <a href={url} target="_blank" rel="noreferrer" className="btn btn-sm btn-secondary flex-1">{t('view')}</a>
                      <form action={deleteServiceAttachment.bind(null, d.id, record.id, d.storage_path, label)}>
                        <button className="btn btn-sm btn-danger">{t('del')}</button>
                      </form>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
        <form action={uploadServiceAttachment.bind(null, record.id, record.appliance_id)} className="flex gap-2 items-end flex-wrap border-t border-gray-100 pt-4">
          <div className="flex-1" style={{ minWidth: 200 }}>
            <label className="label">{t('file_label')}</label>
            <input type="file" name="file" accept="image/*,application/pdf" required className="input" />
          </div>
          <button type="submit" className="btn btn-primary">{t('upload')}</button>
        </form>
      </div>
    </div>
  );
}
