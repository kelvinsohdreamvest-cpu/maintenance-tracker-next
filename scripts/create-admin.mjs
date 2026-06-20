// Creates (or updates) the first admin user via the Supabase service_role key.
// Usage: node scripts/create-admin.mjs <email> <password>
import fs from 'node:fs';
import { createClient } from '@supabase/supabase-js';

// Load .env.local
const env = Object.fromEntries(
  fs.readFileSync(new URL('../.env.local', import.meta.url), 'utf8')
    .split('\n')
    .filter((l) => l.trim() && !l.startsWith('#'))
    .map((l) => {
      const i = l.indexOf('=');
      return [l.slice(0, i).trim(), l.slice(i + 1).trim()];
    }),
);

const url = env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = env.SUPABASE_SERVICE_ROLE_KEY;
const email = process.argv[2];
const password = process.argv[3];

if (!email || !password) {
  console.error('Usage: node scripts/create-admin.mjs <email> <password>');
  process.exit(1);
}

const supabase = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const { data, error } = await supabase.auth.admin.createUser({
  email,
  password,
  email_confirm: true,
  user_metadata: { full_name: 'Administrator', username: email.split('@')[0], role: 'admin' },
});

if (error) {
  console.error('ERROR:', error.message);
  process.exit(1);
}

// Make sure the profile row is admin (in case the trigger defaulted it).
await supabase.from('profiles').update({ role: 'admin', full_name: 'Administrator' }).eq('id', data.user.id);

console.log('Admin created:', email, '(id ' + data.user.id + ')');
