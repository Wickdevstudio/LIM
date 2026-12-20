import { headers } from 'next/headers';
import { createAdminSupabaseClient, createServerSupabaseClient } from '@/lib/supabase/server';

export interface AuditLogInput {
  actorId: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  branchId?: string | null;
  beforeData?: Record<string, unknown> | null;
  afterData?: Record<string, unknown> | null;
}

export async function recordAuditLog(input: AuditLogInput): Promise<void> {
  try {
    const client = createAdminSupabaseClient() ?? createServerSupabaseClient();
    if (!client) return;

    let ipAddress: string | null = null;
    let userAgent: string | null = null;

    try {
      const hdrs = headers();
      ipAddress = hdrs.get('x-forwarded-for')?.split(',')[0]?.trim() ?? null;
      userAgent = hdrs.get('user-agent') ?? null;
    } catch {
      // Ignore if outside request context
    }

    await client.from('audit_logs').insert({
      actor_id: input.actorId,
      action: input.action,
      entity_type: input.entityType,
      entity_id: input.entityId ?? null,
      branch_id: input.branchId ?? null,
      before_data: input.beforeData ?? null,
      after_data: input.afterData ?? null,
      ip_address: ipAddress,
      user_agent: userAgent,
    });
  } catch (err) {
    console.error('[AuditLog] Failed to record audit log:', err);
  }
}
