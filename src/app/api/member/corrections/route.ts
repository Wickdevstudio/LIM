import { NextResponse } from 'next/server';
import { getAuthContext } from '@/lib/auth/rbac';
import { recordAuditLog } from '@/lib/services/audit';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { correctionRequestSchema } from '@/lib/validators/schemas';

export async function POST(request: Request) {
  const ctx = await getAuthContext();
  if (!ctx || !ctx.member) {
    return NextResponse.json({ error: 'Member record required' }, { status: 403 });
  }

  const supabase = createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ error: 'Database not configured' }, { status: 503 });
  }

  const body = await request.json().catch(() => ({}));
  const parsed = correctionRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
  }

  const { data, error } = await supabase
    .from('member_correction_requests')
    .insert({
      member_id: ctx.member.id,
      requested_by: ctx.userId,
      field_name: parsed.data.field_name,
      requested_value: parsed.data.requested_value,
      reason: parsed.data.reason,
      status: 'PENDING',
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  await recordAuditLog({
    actorId: ctx.userId,
    action: 'MEMBER_CORRECTION_REQUEST',
    entityType: 'member_correction_request',
    entityId: data.id,
    branchId: ctx.member.branch_id,
    afterData: { field_name: parsed.data.field_name },
  });

  return NextResponse.json({ request: data }, { status: 201 });
}
