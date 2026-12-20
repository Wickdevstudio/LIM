import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getAuthContext, hasPermission } from '@/lib/auth/rbac';
import { recordAuditLog } from '@/lib/services/audit';
import { createAdminSupabaseClient } from '@/lib/supabase/server';

const assignRoleSchema = z.object({
  action: z.literal('assign_role'),
  user_id: z.string().uuid(),
  role_id: z.string().uuid(),
  branch_id: z.string().uuid().nullable().optional(),
});

const togglePermSchema = z.object({
  action: z.literal('toggle_permission'),
  role_id: z.string().uuid(),
  permission_id: z.string().uuid(),
  enabled: z.boolean(),
});

export async function POST(request: Request) {
  const ctx = await getAuthContext();
  if (!ctx || !hasPermission(ctx, 'roles:manage')) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const admin = createAdminSupabaseClient();
  if (!admin) return NextResponse.json({ error: 'Service role missing' }, { status: 503 });

  const body = await request.json().catch(() => ({}));

  if (body?.action === 'assign_role') {
    const parsed = assignRoleSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
    }

    const { error } = await admin.from('user_roles').insert({
      user_id: parsed.data.user_id,
      role_id: parsed.data.role_id,
      branch_id: parsed.data.branch_id ?? null,
      assigned_by: ctx.userId,
    });
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });

    await recordAuditLog({
      actorId: ctx.userId,
      action: 'RBAC_ASSIGN_ROLE',
      entityType: 'user_role',
      entityId: parsed.data.user_id,
      branchId: parsed.data.branch_id ?? null,
      afterData: parsed.data,
    });
    return NextResponse.json({ ok: true });
  }

  if (body?.action === 'toggle_permission') {
    const parsed = togglePermSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
    }

    if (parsed.data.enabled) {
      await admin.from('role_permissions').upsert({
        role_id: parsed.data.role_id,
        permission_id: parsed.data.permission_id,
      });
    } else {
      await admin
        .from('role_permissions')
        .delete()
        .eq('role_id', parsed.data.role_id)
        .eq('permission_id', parsed.data.permission_id);
    }

    await recordAuditLog({
      actorId: ctx.userId,
      action: 'RBAC_TOGGLE_PERMISSION',
      entityType: 'role_permission',
      entityId: parsed.data.role_id,
      afterData: parsed.data,
    });

    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: 'Unsupported action' }, { status: 400 });
}
