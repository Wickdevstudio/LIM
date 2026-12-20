import React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Award,
  BookOpen,
  Building2,
  Calendar,
  Clock,
  GitBranch,
  GraduationCap,
  History,
  Landmark,
  Mail,
  MapPin,
  Megaphone,
  Newspaper,
  ScrollText,
  Users,
} from 'lucide-react';
import { PublicShell } from '@/components/layout/PublicShell';
import { AssociationLogo } from '@/components/heritage/AssociationLogo';
import { SectionHeader } from '@/components/heritage/SectionHeader';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { formatDisplayDate, getDictionary, pickLocalized } from '@/i18n';
import { getServerLocale } from '@/i18n/server';
import { HISTORICAL_MILESTONES } from '@/lib/dev-data';
import {
  getBranches,
  getLatestAnnouncements,
  getLatestNews,
  getOpenScholarships,
  getPublicArchiveHighlights,
  getSiteSettings,
  getUpcomingEvents,
} from '@/lib/services/public-data';
import { createServerSupabaseClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const locale = getServerLocale();
  const t = getDictionary(locale);

  const [
    { settings },
    branches,
    news,
    announcements,
    events,
    scholarships,
    archiveItems,
  ] = await Promise.all([
    getSiteSettings(),
    getBranches(6),
    getLatestNews(3),
    getLatestAnnouncements(3),
    getUpcomingEvents(3),
    getOpenScholarships(2),
    getPublicArchiveHighlights(4),
  ]);

  // Fetch current executive committee highlights if database has roster records
  let committeeHighlights: Array<{
    id: string;
    full_name_th: string;
    full_name_zh: string | null;
    full_name_en: string | null;
    committee_positions: { title_th: string; title_zh: string; title_en: string } | null;
  }> = [];
  const supabase = createServerSupabaseClient();
  if (supabase) {
    const { data: currentTerm } = await supabase
      .from('committee_terms')
      .select('id')
      .eq('is_current', true)
      .limit(1)
      .maybeSingle();

    if (currentTerm?.id) {
      const { data: roster } = await supabase
        .from('committee_members')
        .select('id, full_name_th, full_name_zh, full_name_en, committee_positions(title_th, title_zh, title_en)')
        .eq('term_id', currentTerm.id)
        .order('sort_order', { ascending: true })
        .limit(6);

      committeeHighlights = (roster as unknown as typeof committeeHighlights) ?? [];
    }
  }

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
      {/* 1–3. HERO BANNER WITH ASSOCIATION EMBLEM */}
      <section className="relative overflow-hidden bg-heritage-gradient text-white">
        <div
          className="pointer-events-none absolute inset-0 opacity-15"
          style={{
            backgroundImage:
              'radial-gradient(circle at 2px 2px, #B99750 1px, transparent 0)',
            backgroundSize: '28px 28px',
          }}
        />
        <div className="container relative py-16 lg:py-24">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-8">
              <div className="inline-flex items-center gap-2 rounded-full border border-heritage-gold/50 bg-black/20 px-4 py-1.5 text-xs font-medium tracking-wider text-heritage-gold-light">
                <span>{t.home.heroEyebrow}</span>
              </div>
              <h1 className="font-serif text-3xl font-bold leading-tight tracking-tight text-white sm:text-5xl">
                {t.home.heroTitle}
              </h1>
              <p className="max-w-2xl text-base leading-relaxed text-heritage-ivory/90 sm:text-lg">
                {t.home.heroSubtitle}
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Button asChild size="lg" variant="gold">
                  <Link href="/member/register">
                    {t.home.heroCtaMember}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="border-heritage-gold/60 bg-white/10 text-white hover:bg-white/20 hover:text-white"
                >
                  <Link href="/genealogy">
                    <GitBranch className="h-4 w-4" />
                    {t.home.heroCtaGenealogy}
                  </Link>
                </Button>
                <Button
                  asChild
                  size="lg"
                  variant="ghost"
                  className="text-heritage-gold-light hover:bg-white/10 hover:text-white"
                >
                  <Link href="/member/login">{t.home.heroCtaPortal}</Link>
                </Button>
              </div>
            </div>

            <div className="flex justify-center lg:col-span-4">
              <div className="heritage-frame flex w-full max-w-xs flex-col items-center rounded-xl bg-heritage-red-dark/90 p-8 text-center shadow-2xl">
                <AssociationLogo size={96} />
                <p className="mt-4 font-serif text-xl font-bold text-heritage-gold-light">
                  {t.meta.chineseName}
                </p>
                <p className="mt-1 text-sm font-medium text-white">
                  {t.meta.siteName}
                </p>
                <div className="heritage-divider my-4 w-full">
                  <span className="text-xs text-heritage-gold">✦</span>
                </div>
                <p className="text-xs leading-relaxed text-heritage-ivory/80">
                  {t.common.established}
                </p>
                <p className="mt-1 text-[11px] text-heritage-gold-light">
                  Bangkok Headquarters • Charoen Nakhon 1100
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4 & 5. ASSOCIATION INTRODUCTION & PRESIDENT'S MESSAGE */}
      <section className="heritage-lattice-bg border-b border-heritage-gold/25 py-16">
        <div className="container grid gap-8 lg:grid-cols-12">
          <Card className="heritage-frame lg:col-span-7">
            <CardHeader>
              <Badge variant="gold" className="w-fit">
                {t.home.introTitle}
              </Badge>
              <CardTitle className="pt-2 text-2xl text-heritage-red">
                {pickSetting('association_name')}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm leading-relaxed text-heritage-charcoal sm:text-base">
              <p>{pickSetting('about_vision')}</p>
              <div className="rounded-lg border border-heritage-gold/30 bg-heritage-ivory/60 p-4 whitespace-pre-line text-sm">
                {pickSetting('about_mission')}
              </div>
              <Button asChild variant="outline" size="sm">
                <Link href="/about">
                  {t.common.readMore}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="border-heritage-red/20 bg-white lg:col-span-5">
            <CardHeader className="border-b border-heritage-gold/20 bg-heritage-ivory/40">
              <div className="flex items-center gap-2 text-heritage-red">
                <ScrollText className="h-5 w-5 text-heritage-gold-dark" />
                <CardTitle>{t.home.presidentTitle}</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="pt-6 space-y-4">
              <blockquote className="border-l-4 border-heritage-gold pl-4 font-serif text-sm leading-relaxed text-heritage-charcoal italic sm:text-base">
                “{pickSetting('president_message')}”
              </blockquote>
              <p className="text-xs text-heritage-charcoal-muted">
                — {pickSetting('association_name')}
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* 6 & 7. ASSOCIATION HISTORY & HISTORICAL MILESTONES */}
      <section className="bg-white py-16">
        <div className="container space-y-10">
          <div className="grid items-start gap-8 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-5">
              <SectionHeader
                eyebrow={t.common.established}
                title={t.home.historyTitle}
                subtitle={pickSetting('about_history')}
              />
              <Button asChild variant="default">
                <Link href="/about">
                  <History className="h-4 w-4" />
                  {t.common.readMore}
                </Link>
              </Button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
              {HISTORICAL_MILESTONES.map((m) => (
                <Card key={m.year} className="border-heritage-gold/30 bg-heritage-ivory/40">
                  <CardHeader className="pb-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-heritage-gold-dark">
                      {pickLocalized(m as unknown as Record<string, unknown>, 'year', locale)}
                    </span>
                    <CardTitle className="text-base text-heritage-red">
                      {pickLocalized(m as unknown as Record<string, unknown>, 'title', locale)}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-xs leading-relaxed text-heritage-charcoal-muted sm:text-sm">
                      {pickLocalized(m as unknown as Record<string, unknown>, 'desc', locale)}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 8. COMMITTEE HIGHLIGHTS */}
      <section className="heritage-lattice-bg border-y border-heritage-gold/25 py-16">
        <div className="container space-y-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeader
              eyebrow="Governance"
              title={t.home.committeeTitle}
              subtitle={
                locale === 'zh'
                  ? '歷屆與本屆理監事名錄由總會管理後台維護發布。'
                  : locale === 'en'
                  ? 'Executive committees, advisory councils, and youth clubs across terms.'
                  : 'โครงสร้างคณะกรรมการบริหาร คณะกรรมการอาวุโส และชมรมในเครือตามวาระ'
              }
            />
            <Button asChild variant="outline">
              <Link href="/committee">
                {t.common.viewAll}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>

          {committeeHighlights.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {committeeHighlights.map((member) => (
                <Card key={member.id}>
                  <CardHeader>
                    <Badge variant="gold" className="w-fit">
                      {pickLocalized(
                        (member.committee_positions ?? {}) as Record<string, unknown>,
                        'title',
                        locale
                      )}
                    </Badge>
                    <CardTitle className="pt-2 text-lg">
                      {pickLocalized(
                        member as unknown as Record<string, unknown>,
                        'full_name',
                        locale
                      )}
                    </CardTitle>
                  </CardHeader>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="border-dashed border-heritage-gold/60 bg-white/80">
              <CardContent className="flex flex-col items-center justify-between gap-4 py-8 text-center sm:flex-row sm:text-left">
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-heritage-red/10 text-heritage-red">
                    <Users className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="font-serif text-base font-semibold text-heritage-charcoal">
                      {t.nav.committee}
                    </h3>
                    <p className="text-xs text-heritage-charcoal-muted sm:text-sm">
                      {locale === 'zh'
                        ? '系統採實名資料庫管理，不虛構理監事名單；請管理員於 /admin/committee 匯入各屆正式名錄。'
                        : locale === 'en'
                        ? 'Official committee rosters are managed strictly from the verified database without fabricated names.'
                        : 'ระบบจะแสดงรายนามคณะกรรมการจากฐานข้อมูลจริงที่นายทะเบียน/ผู้ดูแลระบบบันทึกไว้ใน /admin/committee'}
                    </p>
                  </div>
                </div>
                <Button asChild variant="outline" size="sm">
                  <Link href="/committee">{t.common.viewAll}</Link>
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </section>

      {/* 9 & 10. LATEST NEWS & ANNOUNCEMENTS */}
      <section className="bg-white py-16">
        <div className="container grid gap-10 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            <div className="flex items-center justify-between">
              <SectionHeader eyebrow="Newsroom" title={t.home.newsTitle} />
              <Button asChild variant="ghost" size="sm">
                <Link href="/news">
                  {t.common.viewAll} <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {news.map((item) => (
                <Card key={item.id} className="flex flex-col justify-between">
                  <CardHeader>
                    <div className="flex items-center gap-2 text-xs text-heritage-charcoal-muted">
                      <Newspaper className="h-3.5 w-3.5 text-heritage-red" />
                      <span>{formatDisplayDate(item.published_at, locale)}</span>
                    </div>
                    <CardTitle className="line-clamp-2 pt-1 text-base text-heritage-red">
                      {pickLocalized(item as unknown as Record<string, unknown>, 'title', locale)}
                    </CardTitle>
                    <CardDescription className="line-clamp-3">
                      {pickLocalized(item as unknown as Record<string, unknown>, 'excerpt', locale)}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button asChild variant="link" className="px-0">
                      <Link href={`/news/${item.slug}`}>{t.common.readMore}</Link>
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          <div className="space-y-6 lg:col-span-4">
            <div className="flex items-center justify-between">
              <SectionHeader eyebrow="Notices" title={t.home.announcementsTitle} />
              <Button asChild variant="ghost" size="sm">
                <Link href="/announcements">{t.common.viewAll}</Link>
              </Button>
            </div>
            <div className="space-y-3">
              {announcements.map((ann) => (
                <Card key={ann.id} className="border-l-4 border-l-heritage-red">
                  <CardHeader className="py-4">
                    <div className="flex items-center justify-between gap-2">
                      <Badge
                        variant={
                          ann.priority === 'URGENT'
                            ? 'destructive'
                            : ann.priority === 'IMPORTANT'
                            ? 'gold'
                            : 'outline'
                        }
                      >
                        <Megaphone className="mr-1 h-3 w-3" />
                        {ann.priority}
                      </Badge>
                      <span className="text-[11px] text-heritage-charcoal-muted">
                        {formatDisplayDate(ann.published_at, locale)}
                      </span>
                    </div>
                    <CardTitle className="pt-2 text-sm">
                      {pickLocalized(ann as unknown as Record<string, unknown>, 'title', locale)}
                    </CardTitle>
                    <CardDescription className="line-clamp-2 text-xs">
                      {pickLocalized(ann as unknown as Record<string, unknown>, 'content', locale)}
                    </CardDescription>
                  </CardHeader>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 11 & 12. UPCOMING EVENTS & SCHOLARSHIPS */}
      <section className="heritage-lattice-bg border-y border-heritage-gold/25 py-16">
        <div className="container grid gap-10 lg:grid-cols-2">
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <SectionHeader eyebrow="Calendar" title={t.home.eventsTitle} />
              <Button asChild variant="outline" size="sm">
                <Link href="/events">{t.common.viewAll}</Link>
              </Button>
            </div>
            <div className="space-y-4">
              {events.map((ev) => (
                <Card key={ev.id}>
                  <CardHeader className="pb-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Badge variant="gold">
                        <Calendar className="mr-1 h-3 w-3" />
                        {formatDisplayDate(ev.start_at, locale)}
                      </Badge>
                      {ev.capacity && (
                        <span className="text-xs text-heritage-charcoal-muted">
                          Capacity: {ev.capacity}
                        </span>
                      )}
                    </div>
                    <CardTitle className="pt-1 text-lg text-heritage-red">
                      <Link href={`/events/${ev.slug}`} className="hover:underline">
                        {pickLocalized(ev as unknown as Record<string, unknown>, 'title', locale)}
                      </Link>
                    </CardTitle>
                    <CardDescription>
                      {pickLocalized(ev as unknown as Record<string, unknown>, 'location', locale)}
                    </CardDescription>
                  </CardHeader>
                </Card>
              ))}
            </div>
          </div>

          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <SectionHeader eyebrow="Education" title={t.home.scholarshipsTitle} />
              <Button asChild variant="outline" size="sm">
                <Link href="/scholarships">{t.common.viewAll}</Link>
              </Button>
            </div>
            <div className="space-y-4">
              {scholarships.map((sch) => (
                <Card key={sch.id} className="border-heritage-gold/50">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <Badge variant="success">
                        <GraduationCap className="mr-1 h-3 w-3" />
                        {sch.academic_year}
                      </Badge>
                      <Badge variant="outline">{sch.status}</Badge>
                    </div>
                    <CardTitle className="pt-2 text-lg text-heritage-red">
                      {pickLocalized(sch as unknown as Record<string, unknown>, 'title', locale)}
                    </CardTitle>
                    <CardDescription>
                      {pickLocalized(sch as unknown as Record<string, unknown>, 'description', locale)}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button asChild size="sm" variant="default">
                      <Link href="/scholarships">{t.common.readMore}</Link>
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 13. FAMILY HERITAGE & GENEALOGY SECTION */}
      <section className="bg-heritage-red text-white py-16">
        <div className="container grid items-center gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            <Badge variant="gold">
              <Landmark className="mr-1 h-3 w-3" />
              {t.home.heritageTitle}
            </Badge>
            <h2 className="font-serif text-3xl font-bold text-white">
              {t.genealogy.title}
            </h2>
            <p className="max-w-2xl text-sm leading-relaxed text-heritage-ivory/90 sm:text-base">
              {t.genealogy.subtitle}
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Button asChild variant="gold">
                <Link href="/genealogy">
                  <GitBranch className="h-4 w-4" />
                  {t.home.heroCtaGenealogy}
                </Link>
              </Button>
            </div>
          </div>
          <div className="rounded-xl border border-heritage-gold/40 bg-black/20 p-6 lg:col-span-4">
            <p className="font-serif text-4xl font-bold text-heritage-gold-light">比干公</p>
            <p className="mt-2 text-sm text-heritage-ivory/90">
              {locale === 'zh'
                ? '忠孝傳家 • 慎終追遠 • 分枝載入安全嚴密'
                : locale === 'en'
                ? 'Progressive subtree exploration with verified citations and strict living-member privacy.'
                : 'สืบค้นสายสกุลแบบ Subtree พร้อมหลักฐานอ้างอิงและระบบคุ้มครองข้อมูลบุคคลที่ยังมีชีวิต'}
            </p>
          </div>
        </div>
      </section>

      {/* 14 & 15. REGIONAL BRANCH DIRECTORY & HISTORICAL ARCHIVE GALLERY */}
      <section className="bg-white py-16">
        <div className="container space-y-16">
          <div className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <SectionHeader eyebrow="Nationwide Network" title={t.home.branchesTitle} />
              <Button asChild variant="outline" size="sm">
                <Link href="/branches">{t.common.viewAll}</Link>
              </Button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {branches.map((br) => (
                <Card key={br.id} className="hover:border-heritage-red/60 transition-colors">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <Badge variant={br.is_headquarters ? 'default' : 'gold'}>
                        <Building2 className="mr-1 h-3 w-3" />
                        {br.is_headquarters ? t.common.hqBadge : br.region}
                      </Badge>
                      <span className="text-xs text-heritage-charcoal-muted">{br.province}</span>
                    </div>
                    <CardTitle className="pt-2 text-base text-heritage-red">
                      <Link href={`/branches/${br.slug}`} className="hover:underline">
                        {pickLocalized(br as unknown as Record<string, unknown>, 'name', locale)}
                      </Link>
                    </CardTitle>
                    <CardDescription className="line-clamp-2 text-xs">
                      {pickLocalized(br as unknown as Record<string, unknown>, 'address', locale)}
                    </CardDescription>
                  </CardHeader>
                </Card>
              ))}
            </div>
          </div>

          <div className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <SectionHeader eyebrow="Digital Archive" title={t.home.galleryTitle} />
              <Button asChild variant="outline" size="sm">
                <Link href="/archive">{t.common.viewAll}</Link>
              </Button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {archiveItems.map((doc) => (
                <Card key={doc.id} className="bg-heritage-ivory/40">
                  <CardHeader>
                    <div className="flex items-center justify-between text-xs text-heritage-gold-dark">
                      <span className="inline-flex items-center gap-1 font-semibold">
                        <BookOpen className="h-3.5 w-3.5" />
                        {doc.item_type}
                      </span>
                      {doc.event_year && <span>{doc.event_year}</span>}
                    </div>
                    <CardTitle className="pt-2 text-sm text-heritage-charcoal">
                      {pickLocalized(doc as unknown as Record<string, unknown>, 'title', locale)}
                    </CardTitle>
                    <CardDescription className="line-clamp-2 text-xs">
                      {pickLocalized(doc as unknown as Record<string, unknown>, 'description', locale)}
                    </CardDescription>
                  </CardHeader>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 16. CONTACT INFORMATION */}
      <section className="heritage-lattice-bg border-t border-heritage-gold/30 py-14">
        <div className="container">
          <Card className="heritage-frame overflow-hidden">
            <div className="grid gap-6 p-8 md:grid-cols-3">
              <div className="space-y-2 md:col-span-2">
                <Badge variant="gold">{t.home.contactTitle}</Badge>
                <h2 className="font-serif text-2xl font-bold text-heritage-red">
                  {pickSetting('association_name')}
                </h2>
                <div className="grid gap-3 pt-2 text-sm text-heritage-charcoal sm:grid-cols-2">
                  <div className="flex items-start gap-2">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-heritage-red" />
                    <span>{pickSetting('headquarters_address')}</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <Clock className="mt-0.5 h-4 w-4 shrink-0 text-heritage-red" />
                    <span>{pickSetting('office_hours')}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4 shrink-0 text-heritage-red" />
                    <span>{pickSetting('contact_email')}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Award className="h-4 w-4 shrink-0 text-heritage-red" />
                    <span>{t.common.established}</span>
                  </div>
                </div>
              </div>
              <div className="flex flex-col justify-center gap-3">
                <Button asChild size="lg">
                  <Link href="/contact">{t.nav.contact}</Link>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <Link href="/member/register">{t.nav.register}</Link>
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </section>
    </PublicShell>
  );
}
