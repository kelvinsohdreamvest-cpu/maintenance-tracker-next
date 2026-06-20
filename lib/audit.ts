import { createClient } from '@/lib/supabase/server';

// Records who did what. Called from Server Actions after a mutation.
export async function audit(
  action: 'created' | 'edited' | 'deleted',
  entityType: string,
  entityName: string | null,
  detail?: string | null,
) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let username = user?.email ?? 'unknown';
  if (user) {
    const { data } = await supabase
      .from('profiles')
      .select('username, full_name')
      .eq('id', user.id)
      .single();
    username = data?.full_name || data?.username || username;
  }

  await supabase.from('audit_log').insert({
    user_id: user?.id ?? null,
    username,
    action,
    entity_type: entityType,
    entity_name: entityName,
    detail: detail ?? null,
  });
}
