import React from 'react';
import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import { PublicShell } from '@/components/layout/PublicShell';
import { SectionHeader } from '@/components/heritage/SectionHeader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getDictionary } from '@/i18n';
import { getServerLocale } from '@/i18n/server';
import { getSiteSettings } from '@/lib/services/public-data';

export const dynamic = 'force-dynamic';

export default async function ContactPage() {
  const locale = getServerLocale();
  const t = getDictionary(locale);
  const { settings } = await getSiteSettings();

  const pickSetting = (key: string) => {
    const row = settings[key];
    if (!row) return '';
    return (
      row[`value_${locale}` as keyof typeof row] ||
      row.value_th ||
      row.value_en ||
      row.value_zh ||
      ''
    );
  };

  return (
    <PublicShell>
      <div className="container max-w-4xl space-y-8 py-12">
        <SectionHeader
          eyebrow={t.meta.chineseName}
          title={t.nav.contact}
          subtitle={pickSetting('association_name')}
        />

        <div className="grid gap-6 md:grid-cols-2">
          <Card className="heritage-frame">
            <CardHeader>
              <CardTitle>{t.home.contactTitle}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm text-heritage-charcoal">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-heritage-red" />
                <div>
                  <p className="font-semibold">Address</p>
                  <p>{pickSetting('headquarters_address')}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-heritage-red" />
                <div>
                  <p className="font-semibold">Office Hours</p>
                  <p>{pickSetting('office_hours')}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="mt-0.5 h-5 w-5 shrink-0 text-heritage-red" />
                <div>
                  <p className="font-semibold">Telephone</p>
                  <p>{pickSetting('contact_phone')}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 h-5 w-5 shrink-0 text-heritage-red" />
                <div>
                  <p className="font-semibold">Email</p>
                  <p>{pickSetting('contact_email')}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>
                {locale === 'zh'
                  ? '線上服務窗口'
                  : locale === 'en'
                  ? 'Digital Services'
                  : 'ช่องทางบริการออนไลน์'}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm leading-relaxed text-heritage-charcoal-muted">
              <p>
                {locale === 'zh'
                  ? '會員申請、資料勘誤與獎學金申請均已全面整合至會員專區，方便全泰宗親線上辦理。'
                  : locale === 'en'
                  ? 'Membership applications, profile corrections, event registrations, and scholarship submissions are handled securely through the Member Portal.'
                  : 'การสมัครสมาชิก การขอแก้ไขข้อมูลทะเบียน การลงทะเบียนกิจกรรม และการยื่นขอทุนการศึกษา สามารถดำเนินการผ่านระบบพอร์ทัลสมาชิกได้โดยตรง'}
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </PublicShell>
  );
}
