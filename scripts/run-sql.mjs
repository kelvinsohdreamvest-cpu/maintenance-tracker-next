// Apply a .sql file to the database. Connection string is read from the
// DATABASE_URL env var (never persisted to disk).
//
// Usage:  DATABASE_URL="postgresql://..." node scripts/run-sql.mjs <file.sql>

import fs from 'fs';
import pg from 'pg';

const url = process.env.DATABASE_URL;
const file = process.argv[2];
if (!url) { console.error('Set DATABASE_URL'); process.exit(1); }
if (!file) { console.error('Usage: node scripts/run-sql.mjs <file.sql>'); process.exit(1); }

const sql = fs.readFileSync(file, 'utf8');
const client = new pg.Client({ connectionString: url, ssl: { rejectUnauthorized: false } });
await client.connect();
await client.query(sql);
await client.end();
console.log('Applied', file);
