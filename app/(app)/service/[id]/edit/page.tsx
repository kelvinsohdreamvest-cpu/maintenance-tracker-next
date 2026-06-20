import Link from 'next/link';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { updateService, deleteService } from '@/app/(app)/service/actions';
import ServiceFields from '@/components/ServiceFields';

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

  return (
    <div className="container-page" style={{ maxWidth: 620 }}>
      <div className="text-sm text-gray-500 mb-2">
        <Link href={`/appliances/${appliance?.id}`} style={{ color: '#6b7280' }}>{appliance?.type}</Link> › Edit Record
      </div>
      <h1 className="text-2xl font-bold mb-6">Edit Service Record</h1>
      <div className="card">
        {error && <div className="bg-red-100 text-red-600 border border-red-200 rounded-lg px-3 py-2 text-sm mb-4">Service date is required.</div>}
        <form action={updateService.bind(null, record.id, record.appliance_id)}>
          <ServiceFields record={record} today={today} />
          <div className="flex gap-3 mt-5">
            <button type="submit" className="btn btn-primary">Save Changes</button>
            <Link href={`/appliances/${appliance?.id}`} className="btn btn-secondary">Cancel</Link>
          </div>
        </form>
        <form action={deleteService.bind(null, record.id, record.appliance_id, record.service_date)} className="mt-3 pt-3 border-t border-gray-100">
          <button type="submit" className="btn btn-danger">Delete Record</button>
        </form>
      </div>
    </div>
  );
}
