import { NextResponse } from 'next/server';
import { checkRateLimit } from '@/lib/security/rate-limit';
import { parseAndVerifyQrToken } from '@/lib/security/qr';
import { createAdminSupabaseClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export async function GET(
  request: Request,
  { params }: { params: { token: string } }
) {
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0] ?? 'unknown';
  const rate = checkRateLimit(`verify:${ip}`, 30, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { valid: false, error: 'RATE_LIMITED' },
      { status: 429 }
    );
  }

  const parsed = parseAndVerifyQrToken(params.token);
  if (!parsed.valid || !parsed.token) {
    return NextResponse.json(
      { valid: false, status: 'INVALID_TOKEN' },
      { status: 404 }
    );
  }

  const admin = createAdminSupabaseClient();
  if (!admin) {
    return NextResponse.json(
      { valid: false, status: 'DATABASE_NOT_CONFIGURED' },
      { status: 503 }
    );
  }

  // Strictly select ONLY non-sensitive verification metadata. Never select phone, email, DOB, or address.
  const { data: member } = await admin
    .from('members')
    .select(
      'member_code, status, membership_type, card_issue_date, card_expiry_date, privacy_show_name_on_qr, thai_first_name, thai_last_name, chinese_name'
    )
    .eq('verification_token', parsed.token)
    .is('deleted_at', null)
    .maybeSingle();

  if (!member) {
    return NextResponse.json(
      { valid: false, status: 'NOT_FOUND' },
      { status: 404 }
    );
  }

  return NextResponse.json({
    valid: member.status === 'ACTIVE',
    memberCode: member.member_code,
    status: member.status,
    membershipType: member.membership_type,
    cardIssueDate: member.card_issue_date,
    cardExpiryDate: member.card_expiry_date,
    displayName: member.privacy_show_name_on_qr
      ? `${member.thai_first_name} ${member.thai_last_name}`
      : null,
    chineseName: member.privacy_show_name_on_qr ? member.chinese_name : null,
  });
}
