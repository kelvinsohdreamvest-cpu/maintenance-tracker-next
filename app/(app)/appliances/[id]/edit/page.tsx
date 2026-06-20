import Link from 'next/link';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { updateAppliance, deleteAppliance } from '@/app/(app)/appliances/actions';
import ApplianceFields from '@/components/ApplianceFields';
import { getT } from '@/lib/t';

export default async function EditAppliancePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id } = await params;
  const { error } = await searchParams;
  const supabase = await createClient();
  const { data: appliance } = await supabase
    .from('appliances')
    .select('*, rooms(id, name)')
    .eq('id', id)
    .single();
  if (!appliance) redirect('/condos');
  const room = appliance.rooms as { id: number; name: string } | null;
  const { data: typeRows } = await supabase.from('appliance_types').select('name').order('sort_order').order('name');
  const types = (typeRows || []).map((ty) => ty.name);
  const label = appliance.brand ? `${appliance.type} (${appliance.brand})` : appliance.type;
  const { t } = await getT();

  return (
    <div className="container-page" style={{ maxWidth: 600 }}>
      <div className="text-sm text-gray-500 mb-2">
        <Link href={`/rooms/${room?.id}`} style={{ color: '#6b7280' }}>{room?.name}</Link> › Edit Appliance
      </div>
      <h1 className="text-2xl font-bold mb-6">{t('edit_appliance')}</h1>
      <div className="card">
        {error && <div className="bg-red-100 text-red-600 border border-red-200 rounded-lg px-3 py-2 text-sm mb-4">{t('err_appliance_type')}</div>}
        <form action={updateAppliance.bind(null, appliance.id, appliance.room_id)}>
          <ApplianceFields types={types} appliance={appliance} />
          <div className="flex gap-3 mt-5">
            <button type="submit" className="btn btn-primary">{t('save_changes')}</button>
            <Link href={`/appliances/${appliance.id}`} className="btn btn-secondary">{t('cancel')}</Link>
          </div>
        </form>
        <form action={deleteAppliance.bind(null, appliance.id, appliance.room_id, label)} className="mt-3 pt-3 border-t border-gray-100">
          <button type="submit" className="btn btn-danger">{t('delete_appliance')}</button>
        </form>
      </div>
    </div>
  );
}
