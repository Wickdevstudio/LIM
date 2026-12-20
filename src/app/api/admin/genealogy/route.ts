import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getAuthContext, hasPermission } from '@/lib/auth/rbac';
import { recordAuditLog } from '@/lib/services/audit';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { ancestorSchema, relationshipSchema } from '@/lib/validators/schemas';

export async function POST(request: Request) {
  const ctx = await getAuthContext();
  if (!ctx) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const supabase = createServerSupabaseClient();
  if (!supabase) return NextResponse.json({ error: 'Database unavailable' }, { status: 503 });

  const body = await request.json().catch(() => ({}));
  const kind = body?.kind;

  if (kind === 'ancestor') {
    const parsed = ancestorSchema.safeParse(body.data);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
    }
    if (!hasPermission(ctx, 'genealogy:manage', parsed.data.branch_id)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { data, error } = await supabase
      .from('ancestors')
      .insert({ ...parsed.data, created_by: ctx.userId })
      .select()
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });

    await recordAuditLog({
      actorId: ctx.userId,
      action: 'ANCESTOR_CREATE',
      entityType: 'ancestor',
      entityId: data.id,
      branchId: data.branch_id,
      afterData: { name_th: data.name_th, privacy_level: data.privacy_level },
    });
    return NextResponse.json({ record: data }, { status: 201 });
  }

  if (kind === 'relationship') {
    const parsed = relationshipSchema.safeParse(body.data);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
    }
    if (!hasPermission(ctx, 'genealogy:manage')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { data, error } = await supabase
      .from('family_relationships')
      .insert({ ...parsed.data, created_by: ctx.userId })
      .select()
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });

    await recordAuditLog({
      actorId: ctx.userId,
      action: 'RELATIONSHIP_CREATE',
      entityType: 'family_relationship',
      entityId: data.id,
      afterData: parsed.data,
    });
    return NextResponse.json({ record: data }, { status: 201 });
  }

  return NextResponse.json({ error: 'Invalid kind' }, { status: 400 });
}

const reviewChangeSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(['APPROVED', 'REJECTED']),
  review_notes: z.string().trim().max(1000).optional(),
});

export async function PATCH(request: Request) {
  const ctx = await getAuthContext();
  if (!ctx || !hasPermission(ctx, 'genealogy:manage')) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const supabase = createServerSupabaseClient();
  if (!supabase) return NextResponse.json({ error: 'Database unavailable' }, { status: 503 });

  const body = await request.json().catch(() => ({}));
  const parsed = reviewChangeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
  }

  const { data, error } = await supabase
    .from('genealogy_change_requests')
    .update({
      status: parsed.data.status,
      review_notes: parsed.data.review_notes ?? null,
      reviewed_by: ctx.userId,
      reviewed_at: new Date().toISOString(),
    })
    .eq('id', parsed.data.id)
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  await recordAuditLog({
    actorId: ctx.userId,
    action: `GENEALOGY_CHANGE_${parsed.data.status}`,
    entityType: 'genealogy_change_request',
    entityId: data.id,
  });

  return NextResponse.json({ record: data });
}
