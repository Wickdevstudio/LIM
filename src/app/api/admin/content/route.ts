import { NextResponse } from 'next/server';
import { getAuthContext, hasPermission } from '@/lib/auth/rbac';
import { recordAuditLog } from '@/lib/services/audit';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import type { PermissionCode } from '@/types/domain';

const ENTITY_PERMISSION_MAP: Record<
  string,
  { table: string; perm: PermissionCode; hasBranch?: boolean }
> = {
  news: { table: 'news', perm: 'content:manage', hasBranch: true },
  announcements: { table: 'announcements', perm: 'content:manage', hasBranch: true },
  events: { table: 'events', perm: 'events:manage', hasBranch: true },
  scholarships: { table: 'scholarships', perm: 'scholarships:manage' },
  archive_documents: {
    table: 'archive_documents',
    perm: 'archive:manage',
    hasBranch: true,
  },
  family_branches: { table: 'family_branches', perm: 'branches:manage' },
  committee_terms: { table: 'committee_terms', perm: 'committee:manage' },
  committee_members: { table: 'committee_members', perm: 'committee:manage' },
  site_settings: { table: 'site_settings', perm: 'settings:manage' },
  site_translations: { table: 'site_translations', perm: 'settings:manage' },
};

export async function POST(request: Request) {
  const ctx = await getAuthContext();
  if (!ctx) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const supabase = createServerSupabaseClient();
  if (!supabase) return NextResponse.json({ error: 'Database unavailable' }, { status: 503 });

  const body = await request.json().catch(() => ({}));
  const entity = String(body?.entity ?? '');
  const config = ENTITY_PERMISSION_MAP[entity];
  if (!config) {
    return NextResponse.json({ error: 'Unsupported entity' }, { status: 400 });
  }

  const branchId = config.hasBranch ? body?.data?.branch_id ?? null : null;
  if (!hasPermission(ctx, config.perm, branchId)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const payload = body?.data ?? {};

  if (entity === 'site_settings') {
    const { data, error } = await supabase
      .from('site_settings')
      .upsert(
        { ...payload, updated_by: ctx.userId },
        { onConflict: 'key' }
      )
      .select()
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    await recordAuditLog({
      actorId: ctx.userId,
      action: 'SETTINGS_UPSERT',
      entityType: entity,
      entityId: payload.key,
    });
    return NextResponse.json({ record: data });
  }

  const { data, error } = await supabase
    .from(config.table)
    .insert(payload)
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  await recordAuditLog({
    actorId: ctx.userId,
    action: 'ADMIN_CREATE',
    entityType: entity,
    entityId: data.id ?? null,
    branchId,
    afterData: payload,
  });

  return NextResponse.json({ record: data }, { status: 201 });
}

export async function PATCH(request: Request) {
  const ctx = await getAuthContext();
  if (!ctx) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const supabase = createServerSupabaseClient();
  if (!supabase) return NextResponse.json({ error: 'Database unavailable' }, { status: 503 });

  const body = await request.json().catch(() => ({}));
  const entity = String(body?.entity ?? '');
  const id = String(body?.id ?? '');
  const config = ENTITY_PERMISSION_MAP[entity];
  if (!config || !id) {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }

  if (!hasPermission(ctx, config.perm)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { data, error } = await supabase
    .from(config.table)
    .update(body?.data ?? {})
    .eq('id', id)
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  await recordAuditLog({
    actorId: ctx.userId,
    action: 'ADMIN_UPDATE',
    entityType: entity,
    entityId: id,
    afterData: body?.data ?? {},
  });

  return NextResponse.json({ record: data });
}
