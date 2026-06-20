import Link from 'next/link';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { uploadAttachment, deleteAttachment } from '@/app/(app)/appliances/attachments-actions';
import { deleteService } from '@/app/(app)/service/actions';

export default async function ApplianceDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: appliance } = await supabase
    .from('appliances')
    .select('*, rooms(id, name, units(id, name, condos(id, name)))')
    .eq('id', id)
    .single();
  if (!appliance) redirect('/condos');

  const room = appliance.rooms as { id: number; name: string; units: { id: number; name: string; condos: { id: number; name: string } | null } | null } | null;
  const unit = room?.units ?? null;
  const condo = unit?.condos ?? null;

  const { data: records } = await supabase
    .from('service_records')
    .select('*')
    .eq('appliance_id', id)
    .order('service_date', { ascending: false });

  const { data: attachments } = await supabase
    .from('attachments')
    .select('*')
    .eq('appliance_id', id)
    .order('id', { ascending: false });

  // Private bucket → generate short-lived signed URLs for display.
  const paths = (attachments || []).map((a) => a.storage_path);
  const signed = paths.length
    ? (await supabase.storage.from('attachments').createSignedUrls(paths, 3600)).data
    : [];
  const urlByPath = new Map((signed || []).map((s) => [s.path, s.signedUrl]));

  return (
    <div className="container-page">
      <div className="text-sm text-gray-500 mb-2">
        <Link href="/condos" style={{ color: '#6b7280' }}>Condos</Link> ›{' '}
        <Link href={`/condos/${condo?.id}`} style={{ color: '#6b7280' }}>{condo?.name}</Link> ›{' '}
        <Link href={`/units/${unit?.id}`} style={{ color: '#6b7280' }}>{unit?.name}</Link> ›{' '}
        <Link href={`/rooms/${room?.id}`} style={{ color: '#6b7280' }}>{room?.name}</Link> › {appliance.type}
      </div>

      <div className="flex items-center justify-between mb-5 flex-wrap gap-2">
        <div>
          <h1 className="text-2xl font-bold">{appliance.type}</h1>
          <div className="text-gray-500 text-sm mt-1">
            {[appliance.brand, appliance.model].filter(Boolean).join(' · ')}
            {appliance.purchased_date ? ` · Purchased: ${appliance.purchased_date}` : ''}
          </div>
        </div>
        <div className="flex gap-2">
          <Link href={`/appliances/${appliance.id}/edit`} className="btn btn-secondary">Edit</Link>
          <Link href={`/appliances/${appliance.id}/service/new`} className="btn btn-primary">+ Add Service Record</Link>
        </div>
      </div>

      {appliance.notes && (
        <div className="card" style={{ background: '#fffbeb', border: '1px solid #fde68a', color: '#92400e', padding: '0.85rem 1rem' }}>
          📝 {appliance.notes}
        </div>
      )}

      {/* Documents */}
      <div className="card">
        <h2 className="font-semibold mb-3">📎 Documents <span className="badge badge-blue">{attachments?.length ?? 0}</span></h2>
        {!attachments || attachments.length === 0 ? (
          <p className="text-gray-400 text-sm mb-4">No receipts or warranty cards uploaded yet.</p>
        ) : (
          <div className="grid gap-4 mb-5" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))' }}>
            {attachments.map((at) => {
              const url = urlByPath.get(at.storage_path) || '#';
              const isImg = (at.mime_type || '').startsWith('image/');
              const label = `${at.kind} — ${at.original_name}`;
              return (
                <div key={at.id} className="border border-gray-200 rounded-lg overflow-hidden">
                  <a href={url} target="_blank" rel="noreferrer">
                    {isImg ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={url} alt={at.original_name} style={{ width: '100%', height: 110, objectFit: 'cover', display: 'block' }} />
                    ) : (
                      <div style={{ height: 110 }} className="flex items-center justify-center bg-gray-100 text-4xl">📄</div>
                    )}
                  </a>
                  <div className="p-2">
                    <span className={`badge ${at.kind === 'Warranty Card' ? 'badge-blue' : 'badge-green'}`}>{at.kind}</span>
                    <div className="text-xs text-gray-500 truncate mt-1" title={at.original_name}>{at.original_name}</div>
                    <div className="flex gap-1 mt-2">
                      <a href={url} target="_blank" rel="noreferrer" className="btn btn-sm btn-secondary flex-1">View</a>
                      <form action={deleteAttachment.bind(null, at.id, appliance.id, at.storage_path, label)}>
                        <button className="btn btn-sm btn-danger">Del</button>
                      </form>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
        <form action={uploadAttachment.bind(null, appliance.id)} className="flex gap-2 items-end flex-wrap border-t border-gray-100 pt-4">
          <div>
            <label className="label">Document Type</label>
            <select name="kind" className="input">
              <option value="Receipt">Receipt</option>
              <option value="Warranty Card">Warranty Card</option>
            </select>
          </div>
          <div className="flex-1" style={{ minWidth: 200 }}>
            <label className="label">File (photo or PDF)</label>
            <input type="file" name="file" accept="image/*,application/pdf" required className="input" />
          </div>
          <button type="submit" className="btn btn-primary">Upload</button>
        </form>
      </div>

      {/* Service history */}
      <div className="card !p-0">
        <div className="px-6 py-4 border-b border-gray-100">
          <h2 className="font-semibold">Service History <span className="badge badge-blue">{records?.length ?? 0}</span></h2>
        </div>
        {!records || records.length === 0 ? (
          <div className="text-center text-gray-500 py-12">
            <p>No service records yet.</p>
            <Link href={`/appliances/${appliance.id}/service/new`} className="btn btn-primary mt-4">Add First Record</Link>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data">
              <thead><tr><th>Service Date</th><th>Issue / Work Done</th><th>Action Taken</th><th>Technician</th><th>Cost (RM)</th><th>Next Service</th><th></th></tr></thead>
              <tbody>
                {records.map((r) => (
                  <tr key={r.id}>
                    <td className="font-medium whitespace-nowrap">{r.service_date}</td>
                    <td>{r.issue || '—'}</td>
                    <td className="text-gray-600">{r.action_taken || '—'}</td>
                    <td className="text-gray-500">{r.technician || '—'}</td>
                    <td>{r.cost != null ? `RM ${Number(r.cost).toFixed(2)}` : '—'}</td>
                    <td className="whitespace-nowrap">{r.next_service_date || '—'}</td>
                    <td>
                      <div className="flex gap-2">
                        <Link href={`/service/${r.id}/edit`} className="btn btn-sm btn-secondary">Edit</Link>
                        <form action={deleteService.bind(null, r.id, appliance.id, r.service_date)}>
                          <button className="btn btn-sm btn-danger">Del</button>
                        </form>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
