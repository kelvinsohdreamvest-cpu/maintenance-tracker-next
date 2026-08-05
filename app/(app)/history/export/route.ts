import { createClient } from '@/lib/supabase/server';

// CSV export of maintenance history, honouring the same filters as the page
// (date range / building / type) but ignoring pagination. Auth via proxy middleware.

function csvCell(v: string | null | undefined): string {
  const s = v == null ? '' : String(v);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

type Row = {
  service_date: string;
  issue: string | null;
  action_taken: string | null;
  technician: string | null;
  cost: number | null;
  appliances: {
    type: string;
    rooms: { name: string; units: { name: string; condos: { name: string } | null } | null } | null;
  } | null;
};

export async function GET(request: Request) {
  const sp = new URL(request.url).searchParams;
  const supabase = await createClient();

  let query = supabase
    .from('service_records')
    .select(
      'service_date, issue, action_taken, technician, cost, appliances!inner(type, rooms!inner(name, units!inner(name, condos!inner(name))))'
    )
    .order('service_date', { ascending: false })
    .order('id', { ascending: false });

  if (sp.get('from')) query = query.gte('service_date', sp.get('from')!);
  if (sp.get('to')) query = query.lte('service_date', sp.get('to')!);
  if (sp.get('type')) query = query.eq('appliances.type', sp.get('type')!);
  if (sp.get('building')) query = query.eq('appliances.rooms.units.condos.name', sp.get('building')!);

  const { data } = await query;
  const rows = (data || []) as unknown as Row[];

  const header = ['Date', 'Building', 'Unit', 'Room', 'Appliance', 'Issue', 'Action', 'Technician', 'Cost'];
  const lines = [header.join(',')];
  for (const r of rows) {
    const room = r.appliances?.rooms ?? null;
    const unit = room?.units ?? null;
    const condo = unit?.condos ?? null;
    lines.push(
      [
        csvCell(r.service_date),
        csvCell(condo?.name),
        csvCell(unit?.name),
        csvCell(room?.name),
        csvCell(r.appliances?.type),
        csvCell(r.issue),
        csvCell(r.action_taken),
        csvCell(r.technician),
        csvCell(r.cost != null ? String(r.cost) : ''),
      ].join(',')
    );
  }

  const csv = '﻿' + lines.join('\r\n');
  return new Response(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="maintenance-history.csv"',
    },
  });
}
