import { NextResponse } from 'next/server';
import { getAuthContext } from '@/lib/auth/rbac';
import { checkRateLimit } from '@/lib/security/rate-limit';
import { recordAuditLog } from '@/lib/services/audit';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { membershipApplicationSchema } from '@/lib/validators/schemas';

export async function POST(request: Request) {
  const ctx = await getAuthContext();
  if (!ctx) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const rate = checkRateLimit(`app:${ctx.userId}`, 10, 60_000);
  if (!rate.allowed) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
  }

  const supabase = createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ error: 'Database not configured' }, { status: 503 });
  }

  const body = await request.json().catch(() => ({}));
  const parsed = membershipApplicationSchema.safeParse({
    action: 'SUBMITTED',
    ...(typeof body === 'object' && body !== null ? body : {}),
  });
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Validation failed' },
      { status: 400 }
    );
  }

  const v = parsed.data;
  const nowIso = new Date().toISOString();

  // Check if user already has a DRAFT or NEEDS_CORRECTION application to update
  const { data: existing } = await supabase
    .from('membership_applications')
    .select('id, status')
    .eq('profile_id', ctx.userId)
    .in('status', ['DRAFT', 'NEEDS_CORRECTION'])
    .limit(1)
    .maybeSingle();

  const payload = {
    profile_id: ctx.userId,
    branch_id: v.branch_id || null,
    generation_id: v.generation_id || null,
    status: v.action,
    thai_first_name: v.thai_first_name,
    thai_last_name: v.thai_last_name,
    chinese_name: v.chinese_name || null,
    english_first_name: v.english_first_name || null,
    english_last_name: v.english_last_name || null,
    date_of_birth: v.date_of_birth || null,
    phone: v.phone,
    email: v.email,
    line_id: v.line_id || null,
    address_line: v.address_line,
    province: v.province,
    postal_code: v.postal_code || null,
    father_name: v.father_name || null,
    mother_name: v.mother_name || null,
    ancestral_origin: v.ancestral_origin || null,
    relationship_notes: v.relationship_notes || null,
    pdpa_consent: true,
    pdpa_consent_at: nowIso,
    submitted_at: v.action === 'SUBMITTED' ? nowIso : null,
  };

  let appRecord;
  if (existing) {
    const { data, error } = await supabase
      .from('membership_applications')
      .update(payload)
      .eq('id', existing.id)
      .select()
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    appRecord = data;
  } else {
    const { data, error } = await supabase
      .from('membership_applications')
      .insert(payload)
      .select()
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    appRecord = data;
  }

  await supabase.from('pdpa_consents').insert({
    user_id: ctx.userId,
    consent_type: 'MEMBERSHIP_APPLICATION',
    policy_version: '2026-v1',
    accepted: true,
  });

  await supabase.from('member_status_history').insert({
    application_id: appRecord.id,
    from_status: existing?.status ?? null,
    to_status: v.action,
    changed_by: ctx.userId,
    reason: 'Member submission',
  });

  await recordAuditLog({
    actorId: ctx.userId,
    action: `APPLICATION_${v.action}`,
    entityType: 'membership_application',
    entityId: appRecord.id,
    branchId: v.branch_id || null,
    afterData: { status: v.action },
  });

  return NextResponse.json({ application: appRecord }, { status: 201 });
}
