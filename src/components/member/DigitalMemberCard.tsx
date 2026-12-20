'use client';

import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Printer, ShieldCheck } from 'lucide-react';
import { AssociationLogo } from '@/components/heritage/AssociationLogo';
import { useLocale } from '@/components/providers/LocaleProvider';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { MemberRecord } from '@/types/domain';

export function DigitalMemberCard({
  member,
  signedVerificationToken,
}: {
  member: MemberRecord;
  signedVerificationToken: string;
}) {
  const { t } = useLocale();
  const [qrDataUrl, setQrDataUrl] = useState<string>('');

  useEffect(() => {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const verifyUrl = `${origin}/verify/${signedVerificationToken}`;

    QRCode.toDataURL(verifyUrl, {
      width: 180,
      margin: 1,
      color: {
        dark: '#292B2A',
        light: '#FFFFFF',
      },
    })
      .then(setQrDataUrl)
      .catch(() => setQrDataUrl(''));
  }, [signedVerificationToken]);

  return (
    <div className="space-y-4">
      <div className="relative overflow-hidden rounded-2xl border-2 border-heritage-gold bg-heritage-gradient p-6 text-white shadow-heritage">
        <div
          className="pointer-events-none absolute inset-0 opacity-10"
          style={{
            backgroundImage:
              'radial-gradient(circle at 2px 2px, #B99750 1px, transparent 0)',
            backgroundSize: '20px 20px',
          }}
        />

        <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <AssociationLogo size={48} />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-heritage-gold-light">
                  {t.membership.cardTitle}
                </p>
                <p className="font-serif text-base font-bold">{t.meta.siteName}</p>
                <p className="text-xs text-heritage-gold-light">{t.meta.chineseName}</p>
              </div>
            </div>

            <div className="space-y-1">
              <p className="text-xs uppercase tracking-wider text-heritage-ivory/75">
                {t.membership.memberId}
              </p>
              <p className="font-mono text-2xl font-bold tracking-wider text-heritage-gold-light">
                {member.member_code ?? 'PENDING'}
              </p>
            </div>

            <div>
              <p className="text-lg font-bold">
                {member.thai_first_name} {member.thai_last_name}
              </p>
              {member.chinese_name && (
                <p className="text-sm text-heritage-gold-light">{member.chinese_name}</p>
              )}
              {(member.english_first_name || member.english_last_name) && (
                <p className="text-xs text-heritage-ivory/80">
                  {member.english_first_name} {member.english_last_name}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1 text-xs">
              <Badge variant="gold">{member.status}</Badge>
              <span className="text-heritage-ivory/80">
                {t.membership.issueDate}: {member.card_issue_date ?? '-'}
              </span>
            </div>
          </div>

          <div className="flex flex-col items-center gap-2 rounded-xl bg-white p-3 text-center text-heritage-charcoal shadow-md">
            {qrDataUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={qrDataUrl}
                alt="Member Verification QR"
                className="h-32 w-32"
              />
            ) : (
              <div className="flex h-32 w-32 items-center justify-center bg-heritage-ivory text-xs">
                QR
              </div>
            )}
            <div className="flex items-center gap-1 text-[10px] font-medium text-heritage-charcoal-muted">
              <ShieldCheck className="h-3 w-3 text-heritage-red" />
              <span>{t.membership.verifyQrLabel}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="no-print flex justify-end">
        <Button type="button" variant="outline" size="sm" onClick={() => window.print()}>
          <Printer className="h-4 w-4" />
          Print Digital Card
        </Button>
      </div>
    </div>
  );
}
