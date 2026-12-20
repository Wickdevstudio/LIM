import { NextResponse } from 'next/server';
import { getAuthContext } from '@/lib/auth/rbac';
import { recordAuditLog } from '@/lib/services/audit';
import { createServerSupabaseClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

/**
 * Thailand PDPA Right to Data Portability:
 * Allows an authenticated member to export their own personal records in JSON format.
 */
export async function GET() {
  const ctx = await getAuthContext();
  if (!ctx) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const supabase = createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ error: 'Database not configured' }, { status: 503 });
  }

  const [{ data: profile }, { data: applications }, { data: consents }] =
    await Promise.all([
      supabase.from('profiles').select('*').eq('id', ctx.userId).maybeSingle(),
      supabase
        .from('membership_applications')
        .select('*')
        .eq('profile_id', ctx.userId),
      supabase.from('pdpa_consents').select('*').eq('user_id', ctx.userId),
    ]);

  let addresses = null;
  let contacts = null;
  if (ctx.member) {
    const [{ data: addr }, { data: cont }] = await Promise.all([
      supabase.from('member_addresses').select('*').eq('member_id', ctx.member.id),
      supabase.from('member_contacts').select('*').eq('member_id', ctx.member.id),
    ]);
    addresses = addr;
    contacts = cont;
  }

  await recordAuditLog({
    actorId: ctx.userId,
    action: 'PDPA_DATA_EXPORT',
    entityType: 'profile',
    entityId: ctx.userId,
  });

  const exportPayload = {
    exportedAt: new Date().toISOString(),
    policy: 'Thailand PDPA Data Export',
    profile,
    member: ctx.member,
    addresses,
    contacts,
    applications,
    consents,
  };

  return new NextResponse(JSON.stringify(exportPayload, null, 2), {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
      'Content-Disposition': `attachment; filename="lim-pdpa-export-${ctx.userId.slice(0, 8)}.json"`,
    },
  });
}
