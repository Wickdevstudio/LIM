import React from 'react';
import { Award, Compass, History, Network, Target } from 'lucide-react';
import { PublicShell } from '@/components/layout/PublicShell';
import { SectionHeader } from '@/components/heritage/SectionHeader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getDictionary, pickLocalized } from '@/i18n';
import { getServerLocale } from '@/i18n/server';
import { HISTORICAL_MILESTONES } from '@/lib/dev-data';
import { getSiteSettings } from '@/lib/services/public-data';

export const dynamic = 'force-dynamic';

export default async function AboutPage() {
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
      <div className="container space-y-12 py-12">
        <SectionHeader
          eyebrow={t.common.established}
          title={t.nav.about}
          subtitle={pickSetting('association_name')}
        />

        {/* History */}
        <Card className="heritage-frame">
          <CardHeader>
            <div className="flex items-center gap-2 text-heritage-red">
              <History className="h-5 w-5 text-heritage-gold-dark" />
              <CardTitle>{t.home.historyTitle}</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="text-sm leading-relaxed text-heritage-charcoal sm:text-base whitespace-pre-line">
            {pickSetting('about_history')}
          </CardContent>
        </Card>

        {/* Vision, Mission & Objectives */}
        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2 text-heritage-red">
                <Compass className="h-5 w-5 text-heritage-gold-dark" />
                <CardTitle>
                  {locale === 'zh' ? '願景' : locale === 'en' ? 'Vision' : 'วิสัยทัศน์'}
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="text-sm leading-relaxed text-heritage-charcoal">
              {pickSetting('about_vision')}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center gap-2 text-heritage-red">
                <Target className="h-5 w-5 text-heritage-gold-dark" />
                <CardTitle>
                  {locale === 'zh'
                    ? '宗旨與任務'
                    : locale === 'en'
                    ? 'Mission & Objectives'
                    : 'พันธกิจและวัตถุประสงค์'}
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="whitespace-pre-line text-sm leading-relaxed text-heritage-charcoal">
              {pickSetting('about_mission')}
            </CardContent>
          </Card>
        </div>

        {/* Organization Structure */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2 text-heritage-red">
              <Network className="h-5 w-5 text-heritage-gold-dark" />
              <CardTitle>
                {locale === 'zh'
                  ? '組織架構'
                  : locale === 'en'
                  ? 'Organizational Structure'
                  : 'โครงสร้างองค์กร'}
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 text-sm">
            {[
              {
                th: 'คณะกรรมการอาวุโสและที่ปรึกษากิตติมศักดิ์',
                zh: '永遠名譽會長暨資深委員會',
                en: 'Honorary Presidents & Senior Council',
              },
              {
                th: 'คณะกรรมการบริหารสมาคม (ตามวาระ)',
                zh: '總會理監事執行委員會',
                en: 'Executive Board (Term-based)',
              },
              {
                th: 'ฝ่ายวิชาการ พงศาวดาร และทุนการศึกษา',
                zh: '族譜文史與教育獎學金部',
                en: 'Genealogy, Archive & Scholarship Divisions',
              },
              {
                th: 'ชมรมลูกหลานและเครือข่ายสาขาภูมิภาค',
                zh: '青年團、碩博士聯誼會暨各地分會',
                en: 'Youth/Scholars Clubs & Regional Branches',
              },
            ].map((item, idx) => (
              <div
                key={idx}
                className="rounded-lg border border-heritage-gold/30 bg-heritage-ivory/40 p-4 font-medium text-heritage-charcoal"
              >
                {item[locale]}
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Historical Timeline & Achievements */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Award className="h-5 w-5 text-heritage-red" />
            <h2 className="font-serif text-2xl font-bold text-heritage-red">
              {t.home.milestonesTitle}
            </h2>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {HISTORICAL_MILESTONES.map((m) => (
              <Card key={m.year}>
                <CardHeader className="pb-2">
                  <span className="text-xs font-bold text-heritage-gold-dark">
                    {pickLocalized(m as unknown as Record<string, unknown>, 'year', locale)}
                  </span>
                  <CardTitle className="text-lg">
                    {pickLocalized(m as unknown as Record<string, unknown>, 'title', locale)}
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-heritage-charcoal-muted">
                  {pickLocalized(m as unknown as Record<string, unknown>, 'desc', locale)}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </PublicShell>
  );
}
