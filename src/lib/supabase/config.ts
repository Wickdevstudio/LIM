export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return Boolean(
    url &&
      anonKey &&
      !url.includes('your-project-ref') &&
      !anonKey.includes('your-supabase-anon-key')
  );
}

export function isServiceRoleConfigured(): boolean {
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return Boolean(
    isSupabaseConfigured() &&
      serviceKey &&
      !serviceKey.includes('your-supabase-service-role-key')
  );
}

/**
 * Resolves the active Netlify deployment origin automatically from Netlify runtime env vars.
 */
export function getNetlifySiteUrl(): string {
  return process.env.URL || process.env.DEPLOY_PRIME_URL || '';
}
