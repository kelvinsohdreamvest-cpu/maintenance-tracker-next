import Link from 'next/link';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { createRoom } from '@/app/(app)/rooms/actions';
import { getT } from '@/lib/t';

export default async function NewRoomPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id } = await params;
  const { error } = await searchParams;
  const supabase = await createClient();
  const { data: unit } = await supabase.from('units').select('id, name').eq('id', id).single();
  if (!unit) redirect('/condos');
  const { t } = await getT();

  return (
    <div className="container-page" style={{ maxWidth: 600 }}>
      <div className="text-sm text-gray-500 mb-2">
        <Link href={`/units/${unit.id}`} style={{ color: '#6b7280' }}>{unit.name}</Link> › New Room
      </div>
      <h1 className="text-2xl font-bold mb-6">{t('add_room_h1')}</h1>
      <div className="card">
        {error && <div className="bg-red-100 text-red-600 border border-red-200 rounded-lg px-3 py-2 text-sm mb-4">{t('err_room_name')}</div>}
        <form action={createRoom.bind(null, unit.id)}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label">{t('room_name_req')}</label>
              <input name="name" required placeholder="e.g. Master Bedroom, Kitchen" className="input" />
            </div>
            <div>
              <label className="label">{t('type')}</label>
              <select name="type" className="input" defaultValue="Normal">
                <option value="Normal">{t('room_type_normal')}</option>
                <option value="Common Area">{t('room_type_common')}</option>
              </select>
            </div>
          </div>
          <div className="mt-4">
            <label className="label">{t('notes')}</label>
            <textarea name="notes" rows={3} className="input" />
          </div>
          <div className="flex gap-3 mt-5">
            <button type="submit" className="btn btn-primary">{t('add_room_h1')}</button>
            <Link href={`/units/${unit.id}`} className="btn btn-secondary">{t('cancel')}</Link>
          </div>
        </form>
      </div>
    </div>
  );
}
