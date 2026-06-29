import { getUpcoming } from '@/lib/upcoming';
import type { ServiceStatus } from '@/lib/serviceSchedule';

// CSV export of the upcoming-service list, honouring the same filters as the page
// (building / type / status / due-within) but ignoring pagination — the full
// matching set is exported. Auth is enforced by the proxy middleware.

function csvCell(v: string | null | undefined): string {
  const s = v == null ? '' : String(v);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

const STATUS_LABEL: Record<string, string> = {
  overdue: 'Overdue',
  'due-soon': 'Due Soon',
  ok: 'OK',
  'no-date': 'No date',
};

export async function GET(request: Request) {
  const sp = new URL(request.url).searchParams;

  const statusParam = sp.get('status') || '';
  const status = (['overdue', 'due-soon', 'ok'].includes(statusParam) ? statusParam : undefined) as
    | ServiceStatus
    | undefined;
  const dueRaw = sp.get('due');
  const dueWithinDays = dueRaw && /^\d+$/.test(dueRaw) ? parseInt(dueRaw, 10) : undefined;

  const rows = await getUpcoming({
    building: sp.get('building') || undefined,
    type: sp.get('type') || undefined,
    status,
    dueWithinDays,
  });

  const header = ['Building', 'Unit', 'Room', 'Appliance', 'Last Service', 'Issue', 'Next Service', 'Status'];
  const lines = [header.join(',')];
  for (const r of rows) {
    lines.push(
      [
        csvCell(r.condoName),
        csvCell(r.unitName),
        csvCell(r.roomName),
        csvCell(r.type),
        csvCell(r.lastService),
        csvCell(r.issue),
        csvCell(r.nextDue),
        csvCell(STATUS_LABEL[r.status] ?? r.status),
      ].join(',')
    );
  }

  // BOM + CRLF so Excel/Sheets open the UTF-8 file cleanly.
  const csv = '﻿' + lines.join('\r\n');
  return new Response(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="upcoming-service.csv"',
    },
  });
}
