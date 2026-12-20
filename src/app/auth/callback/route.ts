import { NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const next = searchParams.get('next') ?? '/member/dashboard';

  // Prevent open redirect: only allow relative internal paths
  const safeNext = next.startsWith('/') && !next.startsWith('//') ? next : '/member/dashboard';

  if (code) {
    const supabase = createServerSupabaseClient();
    if (supabase) {
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (!error) {
        return NextResponse.redirect(`${origin}${safeNext}`);
      }
    }
  }

  return NextResponse.redirect(`${origin}/member/login?error=auth_callback_failed`);
}
