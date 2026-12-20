import React from 'react';
import { Users } from 'lucide-react';
import { PublicShell } from '@/components/layout/PublicShell';
import { SectionHeader } from '@/components/heritage/SectionHeader';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { getDictionary, pickLocalized } from '@/i18n';
import { getServerLocale } from '@/i18n/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export default async function CommitteePage({
  searchParams,
}: {
  searchParams?: { term?: string };
}) {
  const locale = getServerLocale();
  const t = getDictionary(locale);
  const supabase = createServerSupabaseClient();

  let terms: Array<{
    id: string;
    term_number: number;
    title_th: string;
    title_zh: string;
    title_en: string;
    start_date: string;
    end_date: string | null;
    is_current: boolean;
    committees: { name_th: string; name_zh: string; name_en: string } | null;
  }> = [];

  let roster: Array<{
    id: string;
    full_name_th: string;
    full_name_zh: string | null;
    full_name_en: string | null;
    bio_th: string | null;
    bio_zh: string | null;
    bio_en: string | null;
    committee_positions: {
      category: string;
      title_th: string;
      title_zh: string;
      title_en: string;
      sort_order: number;
    } | null;
  }> = [];

  let selectedTermId = searchParams?.term ?? '';

  if (supabase) {
    const { data: termRows } = await supabase
      .from('committee_terms')
      .select('id, term_number, title_th, title_zh, title_en, start_date, end_date, is_current, committees(name_th, name_zh, name_en)')
      .order('is_current', { ascending: false })
      .order('term_number', { ascending: false });

    terms = (termRows as unknown as typeof terms) ?? [];
    if (!selectedTermId && terms.length > 0) {
      selectedTermId = terms[0].id;
    }

    if (selectedTermId) {
      const { data: memberRows } = await supabase
        .from('committee_members')
        .select('id, full_name_th, full_name_zh, full_name_en, bio_th, bio_zh, bio_en, committee_positions(category, title_th, title_zh, title_en, sort_order)')
        .eq('term_id', selectedTermId)
        .order('sort_order', { ascending: true });

      roster = (memberRows as unknown as typeof roster) ?? [];
    }
  }

  return (
    <PublicShell>
      <div className="container space-y-10 py-12">
        <SectionHeader
          eyebrow="Leadership & Terms"
          title={t.nav.committee}
          subtitle={
            locale === 'zh'
              ? '依屆別查詢名譽會長、會長、副會長、秘書長、財務及理監事名錄'
              : locale === 'en'
              ? 'Official committee records organized by term and governance role.'
              : 'ทำเนียบคณะกรรมการบริหาร นายกกิตติมศักดิ์ อุปนายก เลขาธิการ เหรัญญิก และกรรมการตามวาระ'
          }
        />

        {terms.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {terms.map((term) => (
              <a
                key={term.id}
                href={`/committee?term=${term.id}`}
                className={`rounded-md border px-3 py-1.5 text-sm font-medium transition-colors ${
                  term.id === selectedTermId
                    ? 'border-heritage-red bg-heritage-red text-white'
                    : 'border-heritage-gold/40 bg-white text-heritage-charcoal hover:bg-heritage-ivory'
                }`}
              >
                {pickLocalized(term as unknown as Record<string, unknown>, 'title', locale)}
                {term.is_current && ' ★'}
              </a>
            ))}
          </div>
        )}

        {roster.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {roster.map((item) => (
              <Card key={item.id} className="heritage-frame">
                <CardHeader>
                  <Badge variant="gold" className="w-fit">
                    {pickLocalized(
                      (item.committee_positions ?? {}) as Record<string, unknown>,
                      'title',
                      locale
                    )}
                  </Badge>
                  <CardTitle className="pt-2 text-lg text-heritage-red">
                    {pickLocalized(item as unknown as Record<string, unknown>, 'full_name', locale)}
                  </CardTitle>
                  {item.full_name_zh && locale !== 'zh' && (
                    <CardDescription>{item.full_name_zh}</CardDescription>
                  )}
                </CardHeader>
                {(item.bio_th || item.bio_zh || item.bio_en) && (
                  <CardContent className="text-xs leading-relaxed text-heritage-charcoal-muted">
                    {pickLocalized(item as unknown as Record<string, unknown>, 'bio', locale)}
                  </CardContent>
                )}
              </Card>
            ))}
          </div>
        ) : (
          <Card className="border-dashed border-heritage-gold/60 bg-white">
            <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
              <Users className="h-10 w-10 text-heritage-gold-dark" />
              <h3 className="font-serif text-lg font-semibold text-heritage-red">
                {locale === 'zh'
                  ? '尚未匯入此屆理監事名錄'
                  : locale === 'en'
                  ? 'No Committee Roster Records Yet'
                  : 'ยังไม่มีข้อมูลรายนามคณะกรรมการในระบบ'}
              </h3>
              <p className="max-w-lg text-sm text-heritage-charcoal-muted">
                {locale === 'zh'
                  ? '為確保歷史與會務名錄真實性，系統不預填虛構人員名單。請管理員透過後台 /admin/committee 建立屆別並匯入正式名單。'
                  : locale === 'en'
                  ? 'To preserve institutional accuracy, no committee names are fabricated. Authorized administrators can add committee terms and rosters in /admin/committee.'
                  : 'เพื่อความถูกต้องของข้อมูลสมาคม ระบบจะไม่สร้างรายชื่อคณะกรรมการสมมติ ผู้ดูแลระบบสามารถเพิ่มวาระและรายนามจริงได้ที่เมนู /admin/committee'}
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </PublicShell>
  );
}
