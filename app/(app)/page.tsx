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

  return (
    <div className="container-page">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">{t('dashboard')}</h1>
        <Link href="/condos" className="btn btn-primary">{t('browse_condos')}</Link>
      </div>

      <div className="grid gap-4" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))' }}>
        {stats.map((s) => (
          <div key={s.label} className="card">
            <div className="text-3xl font-bold" style={{ color: '#1e3a5f' }}>{s.value}</div>
            <div className="text-sm text-gray-500 mt-1">{s.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
