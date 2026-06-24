import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { getT } from '@/lib/t';

export default async function DashboardPage() {
  const supabase = await createClient();
  const { t } = await getT();

  const [{ count: condoCount }, { count: unitCount }, { count: applianceCount }] =
    await Promise.all([
      supabase.from('condos').select('*', { count: 'exact', head: true }),
      supabase.from('units').select('*', { count: 'exact', head: true }),
      supabase.from('appliances').select('*', { count: 'exact', head: true }),
    ]);

  const stats = [
    { label: t('total_condos'), value: condoCount ?? 0 },
    { label: t('total_units'), value: unitCount ?? 0 },
    { label: t('total_appliances'), value: applianceCount ?? 0 },
  ];

  const { data: recent } = await supabase
    .from('service_records')
    .select('id, service_date, issue, action_taken, cost, appliance_id, appliances(type, rooms(name, units(name, condos(name))))')
    .order('service_date', { ascending: false })
    .order('id', { ascending: false })
    .limit(10);

  return (
    <div className="container-page">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">{t('dashboard')}</h1>
        <Link href="/condos" className="btn btn-primary">{t('browse_condos')}</Link>
      </div>

      <div className="grid gap-4 mb-6" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))' }}>
        {stats.map((s) => (
          <div key={s.label} className="card !mb-0">
            <div className="text-3xl font-bold" style={{ color: '#1e3a5f' }}>{s.value}</div>
            <div className="text-sm text-gray-500 mt-1">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="card !p-0">
        <div className="px-6 py-4 border-b border-gray-100">
          <h2 className="font-semibold">{t('dash_recent')}</h2>
        </div>
        {!recent || recent.length === 0 ? (
          <div className="text-center text-gray-500 py-10">{t('no_service_records')}</div>
        ) : (
          <div className="table-wrap">
            <table className="data">
              <thead>
                <tr>
                  <th>{t('col_service_date')}</th>
                  <th>{t('col_location')}</th>
                  <th>{t('col_appliance')}</th>
                  <th>{t('col_issue')}</th>
                  <th>{t('col_cost')}</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((r) => {
                  const ap = r.appliances as unknown as { type: string; rooms: { name: string; units: { name: string; condos: { name: string } | null } | null } | null } | null;
                  const room = ap?.rooms ?? null;
                  const unit = room?.units ?? null;
                  const condo = unit?.condos ?? null;
                  const loc = [condo?.name, unit?.name, room?.name].filter(Boolean).join(' › ') || '—';
                  return (
                    <tr key={r.id}>
                      <td className="whitespace-nowrap">{r.service_date}</td>
                      <td className="text-gray-500 text-sm">{loc}</td>
                      <td>
                        <Link href={`/appliances/${r.appliance_id}`} className="font-medium" style={{ color: '#2563eb' }}>{ap?.type || '—'}</Link>
                      </td>
                      <td className="text-gray-600 text-sm">{r.issue || r.action_taken || '—'}</td>
                      <td className="whitespace-nowrap">{r.cost != null ? `RM ${Number(r.cost).toFixed(2)}` : '—'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
