import Link from 'next/link';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { createService } from '@/app/(app)/service/actions';
import ServiceFields from '@/components/ServiceFields';
import { getT } from '@/lib/t';

export default async function NewServicePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id } = await params;
  const { error } = await searchParams;
  const supabase = await createClient();
  const { data: appliance } = await supabase.from('appliances').select('id, type').eq('id', id).single();
  if (!appliance) redirect('/condos');
  const today = new Date().toISOString().slice(0, 10);
  const { t } = await getT();

  const { data: at } = await supabase
    .from('appliance_types')
    .select('default_interval_days')
    .eq('name', appliance.type)
    .maybeSingle();
  const intervalDays = at?.default_interval_days ?? 0;

  return (
    <div className="container-page" style={{ maxWidth: 620 }}>
      <div className="text-sm text-gray-500 mb-2">
        <Link href={`/appliances/${appliance.id}`} style={{ color: '#6b7280' }}>{appliance.type}</Link> › New Service Record
      </div>
      <h1 className="text-2xl font-bold mb-6">{t('add_service_record_h1')}</h1>
      <div className="card">
        {error && <div className="bg-red-100 text-red-600 border border-red-200 rounded-lg px-3 py-2 text-sm mb-4">{t('err_service_date')}</div>}
        <form action={createService.bind(null, appliance.id)}>
          <ServiceFields today={today} intervalDays={intervalDays} />
          <div className="flex gap-3 mt-5">
            <button type="submit" className="btn btn-primary">{t('save_record')}</button>
            <Link href={`/appliances/${appliance.id}`} className="btn btn-secondary">{t('cancel')}</Link>
          </div>
        </form>
      </div>
    </div>
  );
}
