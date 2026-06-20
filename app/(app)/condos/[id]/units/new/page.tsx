import Link from 'next/link';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { createUnit } from '@/app/(app)/units/actions';
import UnitFields from '@/components/UnitFields';
import { getT } from '@/lib/t';

export default async function NewUnitPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id } = await params;
  const { error } = await searchParams;
  const supabase = await createClient();
  const { data: condo } = await supabase.from('condos').select('id, name').eq('id', id).single();
  if (!condo) redirect('/condos');
  const { t } = await getT();

  return (
    <div className="container-page" style={{ maxWidth: 600 }}>
      <div className="text-sm text-gray-500 mb-2">
        <Link href="/condos" style={{ color: '#6b7280' }}>{t('condos')}</Link> ›{' '}
        <Link href={`/condos/${condo.id}`} style={{ color: '#6b7280' }}>{condo.name}</Link> › {t('new_unit')}
      </div>
      <h1 className="text-2xl font-bold mb-6">{t('add_unit_to')} {condo.name}</h1>
      <div className="card">
        {error && <div className="bg-red-100 text-red-600 border border-red-200 rounded-lg px-3 py-2 text-sm mb-4">{t('err_unit_name')}</div>}
        <form action={createUnit.bind(null, condo.id)}>
          <UnitFields />
          <div className="flex gap-3 mt-5">
            <button type="submit" className="btn btn-primary">{t('add_unit_h1')}</button>
            <Link href={`/condos/${condo.id}`} className="btn btn-secondary">{t('cancel')}</Link>
          </div>
        </form>
      </div>
    </div>
  );
}
