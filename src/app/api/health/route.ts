import { NextResponse } from 'next/server';
import {
  getNetlifySiteUrl,
  isServiceRoleConfigured,
  isSupabaseConfigured,
} from '@/lib/supabase/config';
import { createServerSupabaseClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

/**
 * Netlify Health & Diagnostic Endpoint.
 * Reports Netlify deployment context and Supabase connectivity WITHOUT exposing secrets.
 */
export async function GET() {
  const supabaseConfigured = isSupabaseConfigured();
  const serviceRoleConfigured = isServiceRoleConfigured();
  let databaseReachable = false;

  if (supabaseConfigured) {
    try {
      const supabase = createServerSupabaseClient();
      if (supabase) {
        const { error } = await supabase
          .from('roles')
          .select('id', { count: 'exact', head: true });
        databaseReachable = !error;
      }
    } catch {
      databaseReachable = false;
    }
  }

  return NextResponse.json({
    status: 'ok',
    service: 'lim-family-association-platform',
    platform: 'netlify',
    netlifyContext: process.env.CONTEXT ?? 'unknown',
    netlifySiteUrl: getNetlifySiteUrl() || null,
    timestamp: new Date().toISOString(),
    checks: {
      supabasePublicConfig: supabaseConfigured,
      supabaseServiceRoleConfig: serviceRoleConfigured,
      databaseReachable,
    },
  });
}
