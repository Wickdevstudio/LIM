import { NextResponse } from 'next/server';
import { getAuthContext, hasPermission } from '@/lib/auth/rbac';
import { recordAuditLog } from '@/lib/services/audit';
import { createAdminSupabaseClient } from '@/lib/supabase/server';
import { applicationReviewSchema } from '@/lib/validators/schemas';

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  const ctx = await getAuthContext();
  if (!ctx) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const admin = createAdminSupabaseClient();
  if (!admin) {
    return NextResponse.json({ error: 'Service role not configured' }, { status: 503 });
  }

  const body = await request.json().catch(() => ({}));
  const parsed = applicationReviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid review payload' }, { status: 400 });
  }

  const { data: app, error: fetchErr } = await admin
    .from('membership_applications')
    .select('*')
    .eq('id', params.id)
    .maybeSingle();

  if (fetchErr || !app) {
    return NextResponse.json({ error: 'Application not found' }, { status: 404 });
  }

  if (!hasPermission(ctx, 'applications:review', app.branch_id)) {
    return NextResponse.json({ error: 'Forbidden for this branch' }, { status: 403 });
  }

  const { decision, notes, membership_type } = parsed.data;
  if (decision === 'REJECTED' && (!notes || notes.trim().length < 3)) {
    return NextResponse.json(
      { error: 'Rejection reason is required' },
      { status: 400 }
    );
  }

  const nowIso = new Date().toISOString();
  let createdMemberId: string | null = app.member_id ?? null;
  let generatedCode: string | null = null;

  if (decision === 'APPROVED') {
    const { data: codeData, error: codeErr } = await admin.rpc(
      'generate_next_member_code'
    );
    if (codeErr || !codeData) {
      return NextResponse.json(
        { error: codeErr?.message || 'Failed to generate Member ID' },
        { status: 500 }
      );
    }
    generatedCode = String(codeData);

    const todayDate = nowIso.slice(0, 10);
    const { data: memberRow, error: memberErr } = await admin
      .from('members')
      .insert({
        profile_id: app.profile_id,
        member_code: generatedCode,
        branch_id: app.branch_id,
        generation_id: app.generation_id,
        thai_first_name: app.thai_first_name,
        thai_last_name: app.thai_last_name,
        chinese_name: app.chinese_name,
        english_first_name: app.english_first_name,
        english_last_name: app.english_last_name,
        date_of_birth: app.date_of_birth,
        membership_type: membership_type ?? 'ORDINARY',
        status: 'ACTIVE',
        card_issue_date: todayDate,
        family_relationship_notes: app.relationship_notes,
        joined_at: nowIso,
      })
      .select()
      .single();

    if (memberErr) {
      return NextResponse.json({ error: memberErr.message }, { status: 400 });
    }
    createdMemberId = memberRow.id;

    await Promise.all([
      admin.from('member_addresses').insert({
        member_id: memberRow.id,
        address_type: 'PRIMARY',
        address_line: app.address_line,
        province: app.province,
        postal_code: app.postal_code,
        is_primary: true,
      }),
      admin.from('member_contacts').insert([
        {
          member_id: memberRow.id,
          contact_type: 'MOBILE',
          contact_value: app.phone,
          is_primary: true,
        },
        {
          member_id: memberRow.id,
          contact_type: 'EMAIL',
          contact_value: app.email,
          is_primary: false,
        },
      ]),
    ]);
  }

  const { error: updErr } = await admin
    .from('membership_applications')
    .update({
      status: decision,
      member_id: createdMemberId,
      reviewed_by: ctx.userId,
      reviewed_at: nowIso,
      correction_notes: decision === 'NEEDS_CORRECTION' ? notes ?? null : app.correction_notes,
      rejection_reason: decision === 'REJECTED' ? notes ?? null : app.rejection_reason,
    })
    .eq('id', app.id);

  if (updErr) {
    return NextResponse.json({ error: updErr.message }, { status: 400 });
  }

  await Promise.all([
    admin.from('member_status_history').insert({
      member_id: createdMemberId,
      application_id: app.id,
      from_status: app.status,
      to_status: decision,
      reason: notes ?? null,
      changed_by: ctx.userId,
    }),
    admin.from('notifications').insert({
      user_id: app.profile_id,
      title_th: `อัปเดตสถานะการสมัครสมาชิก: ${decision}`,
      title_zh: `會籍申請狀態更新：${decision}`,
      title_en: `Membership Application Update: ${decision}`,
      body_th: generatedCode
        ? `อนุมัติการสมัครสมาชิกเรียบร้อยแล้ว รหัสสมาชิกของคุณคือ ${generatedCode}`
        : notes || `สถานะคำขอของคุณถูกปรับเป็น ${decision}`,
      body_zh: generatedCode
        ? `您的入會申請已核准，正式會員編號為 ${generatedCode}`
        : notes || `申請狀態已更新為 ${decision}`,
      body_en: generatedCode
        ? `Your membership has been approved. Your Member ID is ${generatedCode}.`
        : notes || `Your application status is now ${decision}.`,
      link: '/member/dashboard',
    }),
    recordAuditLog({
      actorId: ctx.userId,
      action: `APPLICATION_${decision}`,
      entityType: 'membership_application',
      entityId: app.id,
      branchId: app.branch_id,
      beforeData: { status: app.status },
      afterData: { status: decision, member_code: generatedCode },
    }),
  ]);

  return NextResponse.json({
    ok: true,
    decision,
    memberCode: generatedCode,
  });
}
