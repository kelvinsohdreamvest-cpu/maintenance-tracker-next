import Link from 'next/link';
import { createCondo } from '../actions';

export default async function NewCondoPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <div className="container-page" style={{ maxWidth: 600 }}>
      <div className="text-sm text-gray-500 mb-2">
        <Link href="/condos" style={{ color: '#6b7280' }}>Condos</Link> › New Condo
      </div>
      <h1 className="text-2xl font-bold mb-6">Add Condo</h1>
      <div className="card">
        {error && <div className="bg-red-100 text-red-600 border border-red-200 rounded-lg px-3 py-2 text-sm mb-4">Condo name is required.</div>}
        <form action={createCondo}>
          <div className="mb-4">
            <label className="label">Condo Name *</label>
            <input name="name" required placeholder="e.g. Daman Crimson, Casa Tiara" className="input" />
          </div>
          <div className="mb-4">
            <label className="label">Notes</label>
            <textarea name="notes" rows={3} className="input" />
          </div>
          <div className="flex gap-3">
            <button type="submit" className="btn btn-primary">Add Condo</button>
            <Link href="/condos" className="btn btn-secondary">Cancel</Link>
          </div>
        </form>
      </div>
    </div>
  );
}
