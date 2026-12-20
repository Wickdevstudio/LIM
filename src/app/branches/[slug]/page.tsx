import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Mail, MapPin, Phone } from 'lucide-react';
import { PublicShell } from '@/components/layout/PublicShell';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getDictionary, pickLocalized } from '@/i18n';
import { getServerLocale } from '@/i18n/server';
import { DEV_BRANCHES } from '@/lib/dev-data';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import type { FamilyBranch } from '@/types/domain';

export const dynamic = 'force-dynamic';

export default async function BranchDetailPage({
  params,
}: {
  params: { slug: string };
}) {
  const locale = getServerLocale();
  const t = getDictionary(locale);
  const supabase = createServerSupabaseClient();

  let branch: FamilyBranch | null = null;
  if (supabase) {
    const { data } = await supabase
      .from('family_branches')
      .select('*')
      .eq('slug', params.slug)
      .is('deleted_at', null)
      .maybeSingle();
    branch = (data as FamilyBranch | null) ?? null;
  } else {
    branch = DEV_BRANCHES.find((b) => b.slug === params.slug) ?? null;
  }

  if (!branch) notFound();

  return (
    <PublicShell>
      <div className="container space-y-8 py-12">
        <Button asChild variant="ghost" size="sm">
          <Link href="/branches">
            <ArrowLeft className="h-4 w-4" />
            {t.common.back}
          </Link>
        </Button>

        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Badge variant={branch.is_headquarters ? 'default' : 'gold'}>
              {branch.region}
            </Badge>
            <span className="text-sm text-heritage-charcoal-muted">{branch.province}</span>
          </div>
          <h1 className="font-serif text-3xl font-bold text-heritage-red">
            {pickLocalized(branch as unknown as Record<string, unknown>, 'name', locale)}
          </h1>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>
                {locale === 'zh'
                  ? '分會沿革與會務活動'
                  : locale === 'en'
                  ? 'Branch History & Activities'
                  : 'ประวัติความเป็นมาและกิจกรรมสาขา'}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm leading-relaxed text-heritage-charcoal">
              <p>
                {pickLocalized(branch as unknown as Record<string, unknown>, 'history', locale) ||
                  '-'}
              </p>
              <div className="rounded-lg bg-heritage-ivory/60 p-4">
                <p className="font-semibold text-heritage-red">
                  {locale === 'zh'
                    ? '常年活動'
                    : locale === 'en'
                    ? 'Regular Activities'
                    : 'กิจกรรมประจำ'}
                </p>
                <p className="mt-1">
                  {pickLocalized(
                    branch as unknown as Record<string, unknown>,
                    'activities',
                    locale
                  ) || '-'}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{t.nav.contact}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-heritage-red" />
                <span>
                  {pickLocalized(branch as unknown as Record<string, unknown>, 'address', locale) ||
                    '-'}
                </span>
              </div>
              {branch.phone && (
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-heritage-red" />
                  <span>{branch.phone}</span>
                </div>
              )}
              {branch.email && (
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-heritage-red" />
                  <span>{branch.email}</span>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </PublicShell>
  );
}
