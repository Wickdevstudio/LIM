import { NextResponse } from 'next/server';
import { getAuthContext } from '@/lib/auth/rbac';
import { recordAuditLog } from '@/lib/services/audit';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { memberProfileUpdateSchema } from '@/lib/validators/schemas';

export async function PATCH(request: Request) {
  const ctx = await getAuthContext();
  if (!ctx || !ctx.member) {
    return NextResponse.json({ error: 'Member record not found' }, { status: 403 });
  }

  const supabase = createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ error: 'Database not configured' }, { status: 503 });
  }

  const body = await request.json().catch(() => ({}));
  const parsed = memberProfileUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
  }

  const v = parsed.data;

  // Update QR display privacy flag on member
  const { error: mErr } = await supabase
    .from('members')
    .update({ privacy_show_name_on_qr: v.privacy_show_name_on_qr })
    .eq('id', ctx.member.id);

  if (mErr) {
    return NextResponse.json({ error: mErr.message }, { status: 400 });
  }

  // Update or insert primary address
  const { data: existingAddr } = await supabase
    .from('member_addresses')
    .select('id')
    .eq('member_id', ctx.member.id)
    .eq('is_primary', true)
    .maybeSingle();

  if (existingAddr) {
    await supabase
      .from('member_addresses')
      .update({
        address_line: v.address_line,
        province: v.province,
        postal_code: v.postal_code ?? null,
      })
      .eq('id', existingAddr.id);
  } else {
    await supabase.from('member_addresses').insert({
      member_id: ctx.member.id,
      address_type: 'PRIMARY',
      address_line: v.address_line,
      province: v.province,
      postal_code: v.postal_code ?? null,
      is_primary: true,
    });
  }

  // Update mobile contact
  const { data: existingPhone } = await supabase
    .from('member_contacts')
    .select('id')
    .eq('member_id', ctx.member.id)
    .eq('contact_type', 'MOBILE')
    .maybeSingle();

  if (existingPhone) {
    await supabase
      .from('member_contacts')
      .update({ contact_value: v.phone })
      .eq('id', existingPhone.id);
  } else {
    await supabase.from('member_contacts').insert({
      member_id: ctx.member.id,
      contact_type: 'MOBILE',
      contact_value: v.phone,
      is_primary: true,
    });
  }

  await recordAuditLog({
    actorId: ctx.userId,
    action: 'MEMBER_PROFILE_UPDATE',
    entityType: 'member',
    entityId: ctx.member.id,
    branchId: ctx.member.branch_id,
    afterData: { province: v.province, privacy_show_name_on_qr: v.privacy_show_name_on_qr },
  });

  return NextResponse.json({ ok: true });
}
