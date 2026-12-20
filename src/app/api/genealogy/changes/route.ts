import { NextResponse } from 'next/server';
import { getAuthContext } from '@/lib/auth/rbac';
import { recordAuditLog } from '@/lib/services/audit';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { genealogyChangeRequestSchema } from '@/lib/validators/schemas';

export async function POST(request: Request) {
  const ctx = await getAuthContext();
  if (!ctx) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  }

  const supabase = createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ error: 'Database not configured' }, { status: 503 });
  }

  const body = await request.json().catch(() => ({}));
  const parsed = genealogyChangeRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid change request' }, { status: 400 });
  }

  const { data, error } = await supabase
    .from('genealogy_change_requests')
    .insert({
      target_ancestor_id: parsed.data.target_ancestor_id ?? null,
      requested_by: ctx.userId,
      request_type: parsed.data.request_type,
      proposed_payload: parsed.data.proposed_payload,
      reason: parsed.data.reason,
      source_reference: parsed.data.source_reference ?? null,
      status: 'PENDING',
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  await recordAuditLog({
    actorId: ctx.userId,
    action: 'GENEALOGY_CHANGE_REQUEST',
    entityType: 'genealogy_change_request',
    entityId: data.id,
    afterData: { request_type: parsed.data.request_type },
  });

  return NextResponse.json({ request: data }, { status: 201 });
}
