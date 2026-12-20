import React from 'react';
import { CheckCircle2, ShieldAlert, XCircle } from 'lucide-react';
import { PublicShell } from '@/components/layout/PublicShell';
import { AssociationLogo } from '@/components/heritage/AssociationLogo';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { parseAndVerifyQrToken } from '@/lib/security/qr';
import { createAdminSupabaseClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export default async function VerifyMemberCardPage({
  params,
}: {
  params: { token: string };
}) {
  const parsed = parseAndVerifyQrToken(params.token);
  const admin = createAdminSupabaseClient();

  let record: {
    member_code: string | null;
    status: string;
    membership_type: string;
    card_issue_date: string | null;
    privacy_show_name_on_qr: boolean;
    thai_first_name: string;
    thai_last_name: string;
    chinese_name: string | null;
  } | null = null;

  if (parsed.valid && parsed.token && admin) {
    const { data } = await admin
      .from('members')
      .select(
        'member_code, status, membership_type, card_issue_date, privacy_show_name_on_qr, thai_first_name, thai_last_name, chinese_name'
      )
      .eq('verification_token', parsed.token)
      .is('deleted_at', null)
      .maybeSingle();

    record = data;
  }

  const isValidActive = Boolean(record && record.status === 'ACTIVE');

  return (
    <PublicShell>
      <div className="container flex justify-center py-14">
        <Card className="heritage-frame w-full max-w-md">
          <CardHeader className="items-center text-center">
            <AssociationLogo size={56} />
            <CardTitle className="pt-2 text-xl text-heritage-red">
              Digital Membership Verification
            </CardTitle>
            <p className="text-xs text-heritage-charcoal-muted">
              สมาคมตระกูลลิ้มแห่งประเทศไทย • 泰國林氏宗親總會
            </p>
          </CardHeader>
          <CardContent className="space-y-4 text-center">
            {!admin ? (
              <div className="flex flex-col items-center gap-2 text-amber-700">
                <ShieldAlert className="h-10 w-10" />
                <p className="text-sm font-medium">
                  Verification service requires Supabase configuration.
                </p>
              </div>
            ) : !record ? (
              <div className="flex flex-col items-center gap-2 text-red-700">
                <XCircle className="h-10 w-10" />
                <p className="text-base font-semibold">Invalid or Unknown Card Token</p>
                <p className="text-xs text-heritage-charcoal-muted">
                  This QR verification code could not be matched to an active membership record.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                <div
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-semibold ${
                    isValidActive
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {isValidActive ? (
                    <CheckCircle2 className="h-4 w-4" />
                  ) : (
                    <ShieldAlert className="h-4 w-4" />
                  )}
                  <span>Status: {record.status}</span>
                </div>

                <div className="rounded-lg border border-heritage-gold/30 bg-heritage-ivory/60 p-4 text-left text-sm space-y-2">
                  <div className="flex justify-between">
                    <span className="text-heritage-charcoal-muted">Member ID</span>
                    <span className="font-mono font-bold text-heritage-red">
                      {record.member_code ?? 'Pending'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-heritage-charcoal-muted">Type</span>
                    <Badge variant="gold">{record.membership_type}</Badge>
                  </div>
                  {record.privacy_show_name_on_qr && (
                    <div className="flex justify-between">
                      <span className="text-heritage-charcoal-muted">Name</span>
                      <span className="font-medium">
                        {record.thai_first_name} {record.thai_last_name}
                        {record.chinese_name ? ` (${record.chinese_name})` : ''}
                      </span>
                    </div>
                  )}
                  {record.card_issue_date && (
                    <div className="flex justify-between">
                      <span className="text-heritage-charcoal-muted">Issue Date</span>
                      <span>{record.card_issue_date}</span>
                    </div>
                  )}
                </div>

                <p className="text-[11px] text-heritage-charcoal-muted">
                  PDPA Privacy Notice: Personal contact details and documents are never exposed on public verification pages.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </PublicShell>
  );
}
