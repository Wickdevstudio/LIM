import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getAuthContext, hasPermission } from '@/lib/auth/rbac';
import { recordAuditLog } from '@/lib/services/audit';
import { createServerSupabaseClient } from '@/lib/supabase/server';

const patchSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(['PENDING', 'ACTIVE', 'SUSPENDED', 'INACTIVE', 'DECEASED']),
});

export async function PATCH(request: Request) {
  const ctx = await getAuthContext();
  if (!ctx) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const supabase = createServerSupabaseClient();
  if (!supabase) return NextResponse.json({ error: 'Database unavailable' }, { status: 503 });

  const body = await request.json().catch(() => ({}));
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
  }

  const { data: existing } = await supabase
    .from('members')
    .select('id, status, branch_id')
    .eq('id', parsed.data.id)
    .maybeSingle();

  if (!existing) return NextResponse.json({ error: 'Member not found' }, { status: 404 });

  if (!hasPermission(ctx, 'members:manage', existing.branch_id)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { error } = await supabase
    .from('members')
    .update({ status: parsed.data.status })
    .eq('id', existing.id);

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  await Promise.all([
    supabase.from('member_status_history').insert({
      member_id: existing.id,
      from_status: existing.status,
      to_status: parsed.data.status,
      changed_by: ctx.userId,
      reason: 'Admin status update',
    }),
    recordAuditLog({
      actorId: ctx.userId,
      action: 'MEMBER_STATUS_UPDATE',
      entityType: 'member',
      entityId: existing.id,
      branchId: existing.branch_id,
      beforeData: { status: existing.status },
      afterData: { status: parsed.data.status },
    }),
  ]);

  return NextResponse.json({ ok: true });
}
