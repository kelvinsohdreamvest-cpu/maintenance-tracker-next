import Link from 'next/link';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { updateUnit, deleteUnit } from '@/app/(app)/units/actions';
import UnitFields from '@/components/UnitFields';
import { getT } from '@/lib/t';

export default async function EditUnitPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id } = await params;
  const { error } = await searchParams;
  const supabase = await createClient();
  const { data: unit } = await supabase
    .from('units')
    .select('*, condos(name)')
    .eq('id', id)
    .single();
  if (!unit) redirect('/condos');
  const condoName = (unit.condos as { name: string } | null)?.name || 'Condo';
  const { t } = await getT();

  return (
    <div className="container-page" style={{ maxWidth: 600 }}>
      <div className="text-sm text-gray-500 mb-2">
        <Link href="/condos" style={{ color: '#6b7280' }}>{t('condos')}</Link> ›{' '}
        <Link href={`/condos/${unit.condo_id}`} style={{ color: '#6b7280' }}>{condoName}</Link> › {t('edit_unit')}
      </div>
      <h1 className="text-2xl font-bold mb-6">{t('edit_unit')}</h1>
      <div className="card">
        {error && <div className="bg-red-100 text-red-600 border border-red-200 rounded-lg px-3 py-2 text-sm mb-4">{t('err_unit_name')}</div>}
        <form action={updateUnit.bind(null, unit.id, unit.condo_id)}>
          <UnitFields unit={unit} />
          <div className="flex gap-3 mt-5">
            <button type="submit" className="btn btn-primary">{t('save_changes')}</button>
            <Link href={`/units/${unit.id}`} className="btn btn-secondary">{t('cancel')}</Link>
          </div>
        </form>
        <form action={deleteUnit.bind(null, unit.id, unit.condo_id, unit.name)} className="mt-3 pt-3 border-t border-gray-100">
          <button type="submit" className="btn btn-danger">{t('delete_unit')}</button>
        </form>
      </div>
    </div>
  );
}
