// One-time idempotent import of buildings/units/rooms from the cleaned condo
// spreadsheet into Condo -> Unit -> Room -> Appliance.
//
// Input: a JSON file of { "<sheet name>": { units: [{ unit, label, rooms:[..], carparks:[..] }] } }
// produced by parsing clean_room_status_by_condo.xlsx. No tenant PII is read.
//
// Usage (from project root):
//   node scripts/import-rooms.mjs <extracted.json> [--dry-run]
//
// Dedup (all case-insensitive): condo by name, unit by (condo,name),
// room by (unit,name), appliance by (room,type) — only missing pieces are added.
// No service records are created; next-service dates are computed from
// appliance install date + the type's default interval (see lib/serviceSchedule).

import { createClient } from '@supabase/supabase-js';
import fs from 'fs';

const DRY = process.argv.includes('--dry-run');
const jsonPath = process.argv[2];
if (!jsonPath || jsonPath.startsWith('--')) {
  console.error('Usage: node scripts/import-rooms.mjs <extracted.json> [--dry-run]');
  process.exit(1);
}

const env = fs.readFileSync('.env.local', 'utf8');
const get = (k) => (env.match(new RegExp('^' + k + '=(.*)$', 'm')) || [])[1].trim();
const sb = createClient(get('NEXT_PUBLIC_SUPABASE_URL'), get('SUPABASE_SERVICE_ROLE_KEY'));

const data = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));

// Sheet name -> canonical condo name (confirmed with user). Sheets not listed
// keep their sheet name. Matched case-insensitively against existing condos.
const BUILDING_MAP = {
  'BSP SKY PARK': 'BSP Sky Park',
  'DAman Crimson': 'Daman Crimson',
  'Kelana DPutera': "Kelana D'Putera",
  Nikka: 'Nikka Residence',
  Petalz: 'Petalz Residences',
};
const canonCondo = (sheet) => BUILDING_MAP[sheet] ?? sheet;

const COMMON_AREA = 'Common Area';
const appliancesFor = (type) =>
  type === COMMON_AREA ? ['Water Dispenser', 'Washing Machine'] : ['Air Cond'];

function cleanRoom(raw) {
  const s = (raw || '').trim();
  if (!s) return null;
  if (/^\d+(\.0+)?$/.test(s)) return 'ROOM ' + parseInt(s, 10); // 1.0 -> ROOM 1
  const m = /^([A-Za-z])\s*(\(.*\))?$/.exec(s); // A, "A (4)" -> ROOM A
  if (m) return 'ROOM ' + m[1].toUpperCase();
  if (/^studio$/i.test(s)) return 'STUDIO';
  return { skip: s }; // notes/junk: "-", "REPLACED", "Lot 63", ...
}

// --- Build desired structure -------------------------------------------------
const skips = [];
const units = []; // { cn, un, rooms: [{ name, type }] }
for (const [sheet, b] of Object.entries(data)) {
  const cn = canonCondo(sheet);
  for (const u of b.units || []) {
    const un = (u.unit || '').trim();
    if (!un) continue;
    const rooms = [];
    const seen = new Set();
    for (const r of u.rooms || []) {
      const c = cleanRoom(r);
      if (!c) continue;
      if (c.skip) { skips.push(`${sheet} / ${un} / "${c.skip}"`); continue; }
      const key = c.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      rooms.push({ name: c, type: 'Normal' });
    }
    rooms.push({ name: COMMON_AREA, type: COMMON_AREA });
    units.push({ cn, un, rooms });
  }
}

const desiredUnits = new Map(); // uk -> { cn, un }
const desiredRooms = new Map(); // rk -> { uk, name, type }
const desiredAppls = new Map(); // ak -> { rk, type }
for (const u of units) {
  const uk = u.cn.toLowerCase() + '||' + u.un.toLowerCase();
  if (!desiredUnits.has(uk)) desiredUnits.set(uk, { cn: u.cn, un: u.un });
  for (const r of u.rooms) {
    const rk = uk + '||' + r.name.toLowerCase();
    if (!desiredRooms.has(rk)) desiredRooms.set(rk, { uk, name: r.name, type: r.type });
    for (const ty of appliancesFor(r.type)) {
      const ak = rk + '||' + ty.toLowerCase();
      if (!desiredAppls.has(ak)) desiredAppls.set(ak, { rk, type: ty });
    }
  }
}

// --- Preload existing data (name-keyed, works in dry-run) --------------------
async function fetchAll(table, cols) {
  const out = [];
  let from = 0;
  const size = 1000;
  for (;;) {
    const { data: rows, error } = await sb.from(table).select(cols).range(from, from + size - 1);
    if (error) throw new Error(`${table}: ${error.message}`);
    out.push(...rows);
    if (rows.length < size) break;
    from += size;
  }
  return out;
}

const exCondos = await fetchAll('condos', 'id,name');
const condoIdByName = new Map(exCondos.map((c) => [c.name.toLowerCase(), c.id]));
const condoNameById = new Map(exCondos.map((c) => [c.id, c.name]));

const exUnits = await fetchAll('units', 'id,name,condo_id');
const unitIdByKey = new Map();
const unitKeyById = new Map();
for (const u of exUnits) {
  const cn = condoNameById.get(u.condo_id) || '';
  const uk = cn.toLowerCase() + '||' + u.name.toLowerCase();
  unitIdByKey.set(uk, u.id);
  unitKeyById.set(u.id, uk);
}

const exRooms = await fetchAll('rooms', 'id,name,unit_id');
const roomIdByKey = new Map();
const roomKeyById = new Map();
for (const r of exRooms) {
  const uk = unitKeyById.get(r.unit_id);
  if (!uk) continue;
  const rk = uk + '||' + r.name.toLowerCase();
  roomIdByKey.set(rk, r.id);
  roomKeyById.set(r.id, rk);
}

const exAppl = await fetchAll('appliances', 'id,type,room_id');
const applSet = new Set();
for (const a of exAppl) {
  const rk = roomKeyById.get(a.room_id);
  if (rk) applSet.add(rk + '||' + a.type.toLowerCase());
}

// --- Compute what is missing -------------------------------------------------
const newCondoNames = [...new Set([...desiredUnits.values()].map((u) => u.cn))].filter(
  (cn) => !condoIdByName.has(cn.toLowerCase())
);
const newUnits = [...desiredUnits].filter(([uk]) => !unitIdByKey.has(uk));
const newRooms = [...desiredRooms].filter(([rk]) => !roomIdByKey.has(rk));
const newAppls = [...desiredAppls].filter(([ak]) => !applSet.has(ak));
const applOnExisting = newAppls.filter(([, a]) => roomIdByKey.has(a.rk)).length;

console.log('=== IMPORT PLAN' + (DRY ? ' (DRY RUN)' : '') + ' ===');
console.log(`Sheets:                 ${Object.keys(data).length}`);
console.log(`Units in source:        ${units.length}`);
console.log(`Skipped junk rows:      ${skips.length}`);
console.log('---');
console.log(`Condos to create:       ${newCondoNames.length}  (existing: ${exCondos.length})`);
console.log(`Units to create:        ${newUnits.length}  (existing: ${exUnits.length})`);
console.log(`Rooms to create:        ${newRooms.length}  (existing: ${exRooms.length})`);
console.log(`Appliances to create:   ${newAppls.length}  (existing: ${exAppl.length})`);
console.log(`  ...added to existing rooms: ${applOnExisting}`);
if (skips.length) {
  console.log('\nSkipped rows:');
  skips.forEach((s) => console.log('  - ' + s));
}

if (DRY) {
  console.log('\nDry run only — no writes. Re-run without --dry-run to apply.');
  process.exit(0);
}

// --- Apply (passes; each refreshes id maps) ----------------------------------
async function insertChunk(table, rows, ret) {
  const out = [];
  for (let i = 0; i < rows.length; i += 500) {
    const { data: ins, error } = await sb.from(table).insert(rows.slice(i, i + 500)).select(ret);
    if (error) throw new Error(`insert ${table}: ${error.message}`);
    out.push(...ins);
    process.stdout.write(`\r  ${table}: ${out.length}/${rows.length}`);
  }
  if (rows.length) process.stdout.write('\n');
  return out;
}

console.log('\nApplying...');

// Pass A: condos
const insCondos = await insertChunk('condos', newCondoNames.map((name) => ({ name })), 'id,name');
for (const c of insCondos) {
  condoIdByName.set(c.name.toLowerCase(), c.id);
  condoNameById.set(c.id, c.name);
}

// Pass B: units
const unitRows = newUnits.map(([, u]) => ({
  condo_id: condoIdByName.get(u.cn.toLowerCase()),
  name: u.un,
}));
const insUnits = await insertChunk('units', unitRows, 'id,name,condo_id');
for (const u of insUnits) {
  const uk = (condoNameById.get(u.condo_id) || '').toLowerCase() + '||' + u.name.toLowerCase();
  unitIdByKey.set(uk, u.id);
  unitKeyById.set(u.id, uk);
}

// Pass C: rooms
const roomRows = newRooms.map(([, r]) => ({
  unit_id: unitIdByKey.get(r.uk),
  name: r.name,
  type: r.type,
}));
const insRooms = await insertChunk('rooms', roomRows, 'id,name,unit_id');
for (const r of insRooms) {
  const rk = unitKeyById.get(r.unit_id) + '||' + r.name.toLowerCase();
  roomIdByKey.set(rk, r.id);
}

// Pass D: appliances
const applRows = newAppls.map(([, a]) => ({
  room_id: roomIdByKey.get(a.rk),
  type: a.type,
}));
await insertChunk('appliances', applRows, 'id');

console.log('\nDone.');
