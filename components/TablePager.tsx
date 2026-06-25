'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { PER_PAGE_OPTIONS, type PagerLabels } from '@/lib/paging';

// Reusable pagination footer. Reads/writes ?page & ?perPage on the current URL,
// preserving any other query params (search, filters). Changing perPage resets
// to page 1.
export default function TablePager({
  total,
  page,
  perPage,
  labels,
}: {
  total: number;
  page: number;
  perPage: number;
  labels: PagerLabels;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();

  const totalPages = Math.max(1, Math.ceil(total / perPage));
  const cur = Math.min(Math.max(page, 1), totalPages);
  const start = total === 0 ? 0 : (cur - 1) * perPage + 1;
  const end = Math.min(cur * perPage, total);

  const go = (next: { page?: number; perPage?: number }) => {
    const params = new URLSearchParams(sp.toString());
    if (next.perPage != null) {
      params.set('perPage', String(next.perPage));
      params.delete('page');
    }
    if (next.page != null) params.set('page', String(next.page));
    router.push(`${pathname}?${params.toString()}`);
  };

  return (
    <div className="px-6 py-3 border-t border-gray-100 flex items-center justify-between flex-wrap gap-3 text-sm">
      <label className="flex items-center gap-2 text-gray-500">
        {labels.perPage}
        <select
          value={perPage}
          onChange={(e) => go({ perPage: parseInt(e.target.value, 10) })}
          className="input"
          style={{ width: 78, padding: '0.3rem 0.5rem' }}
        >
          {PER_PAGE_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
      </label>
      <div className="flex items-center gap-3">
        <span className="text-gray-500">{start}–{end} {labels.of} {total}</span>
        <button
          type="button"
          disabled={cur <= 1}
          onClick={() => go({ page: cur - 1 })}
          className="btn btn-sm btn-secondary"
          style={{ opacity: cur <= 1 ? 0.4 : 1, cursor: cur <= 1 ? 'not-allowed' : 'pointer' }}
        >
          {labels.prev}
        </button>
        <button
          type="button"
          disabled={cur >= totalPages}
          onClick={() => go({ page: cur + 1 })}
          className="btn btn-sm btn-secondary"
          style={{ opacity: cur >= totalPages ? 0.4 : 1, cursor: cur >= totalPages ? 'not-allowed' : 'pointer' }}
        >
          {labels.next}
        </button>
      </div>
    </div>
  );
}
