import { createClient } from '@supabase/supabase-js';

// Service-role client — SERVER ONLY (never import into client components).
// Bypasses RLS; used for admin tasks like creating auth users.
export function createAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } },
  );
}
