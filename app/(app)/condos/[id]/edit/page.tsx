import Link from 'next/link';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { updateCondo, deleteCondo } from '../../actions';
import { getT } from '@/lib/t';

export default async function EditCondoPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id } = await params;
  const { error } = await searchParams;
  const supabase = await createClient();
  const { data: condo } = await supabase.from('condos').select('*').eq('id', id).single();
  if (!condo) redirect('/condos');
  const { t } = await getT();

  return (
    <div className="container-page" style={{ maxWidth: 600 }}>
      <div className="text-sm text-gray-500 mb-2">
        <Link href="/condos" style={{ color: '#6b7280' }}>{t('condos')}</Link> › {t('edit_condo')}
      </div>
      <h1 className="text-2xl font-bold mb-6">{t('edit_condo')}</h1>
      <div className="card">
        {error && <div className="bg-red-100 text-red-600 border border-red-200 rounded-lg px-3 py-2 text-sm mb-4">{t('err_condo_name')}</div>}
        <form action={updateCondo.bind(null, condo.id)}>
          <div className="mb-4">
            <label className="label">{t('condo_name_req')}</label>
            <input name="name" required defaultValue={condo.name} className="input" />
          </div>
          <div className="mb-4">
            <label className="label">{t('notes')}</label>
            <textarea name="notes" rows={3} defaultValue={condo.notes || ''} className="input" />
          </div>
          <div className="flex gap-3">
            <button type="submit" className="btn btn-primary">{t('save_changes')}</button>
            <Link href={`/condos/${condo.id}`} className="btn btn-secondary">{t('cancel')}</Link>
          </div>
        </form>
        <form action={deleteCondo.bind(null, condo.id, condo.name)} className="mt-3 pt-3 border-t border-gray-100">
          <button type="submit" className="btn btn-danger">{t('delete_condo')}</button>
        </form>
      </div>
    </div>
  );
}
