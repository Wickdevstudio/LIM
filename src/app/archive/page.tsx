import React from 'react';
import Link from 'next/link';
import { BookOpen, Lock, Search } from 'lucide-react';
import { PublicShell } from '@/components/layout/PublicShell';
import { SectionHeader } from '@/components/heritage/SectionHeader';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { getDictionary, pickLocalized } from '@/i18n';
import { getServerLocale } from '@/i18n/server';
import { getAuthContext } from '@/lib/auth/rbac';
import { DEV_ARCHIVE } from '@/lib/dev-data';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import type { ArchiveDocument } from '@/types/domain';

export const dynamic = 'force-dynamic';

export default async function ArchivePage({
  searchParams,
}: {
  searchParams?: { q?: string; type?: string };
}) {
  const locale = getServerLocale();
  const t = getDictionary(locale);
  const ctx = await getAuthContext();
  const queryText = searchParams?.q?.trim() ?? '';
  const typeFilter = searchParams?.type?.trim() ?? '';

  const supabase = createServerSupabaseClient();
  let items: ArchiveDocument[] = [];

  if (supabase) {
    let q = supabase
      .from('archive_documents')
      .select('*')
      .is('deleted_at', null)
      .eq('status', 'PUBLISHED')
      .order('event_year', { ascending: false, nullsFirst: false })
      .order('created_at', { ascending: false })
      .limit(40);

    if (queryText) {
      q = q.or(
        `title_th.ilike.%${queryText}%,title_zh.ilike.%${queryText}%,title_en.ilike.%${queryText}%`
      );
    }
    if (typeFilter) {
      q = q.eq('item_type', typeFilter);
    }

    const { data } = await q;
    items = (data as ArchiveDocument[]) ?? [];
  } else {
    items = DEV_ARCHIVE.filter((d) => {
      const matchesQ =
        !queryText ||
        [d.title_th, d.title_zh, d.title_en]
          .filter(Boolean)
          .some((s) => s!.toLowerCase().includes(queryText.toLowerCase()));
      const matchesType = !typeFilter || d.item_type === typeFilter;
      return matchesQ && matchesType;
    });
  }

  return (
    <PublicShell>
      <div className="container space-y-8 py-12">
        <SectionHeader
          eyebrow="Heritage Preservation"
          title={t.nav.archive}
          subtitle={
            locale === 'zh'
              ? '數位化保存宗親總會歷史照片、會刊、創會文獻、會議紀錄與影音資料'
              : locale === 'en'
              ? 'Historical photographs, documents, publications, meeting records, and videos with tiered access control.'
              : 'คลังดิจิทัลรวบรวมภาพถ่ายประวัติศาสตร์ เอกสารสำคัญ หนังสืออนุสรณ์ บันทึกการประชุม และสื่อบันทึกเหตุการณ์'
          }
        />

        <form className="flex flex-wrap gap-3" method="get">
          <div className="relative min-w-[220px] flex-1">
            <Search className="absolute left-3 top-3 h-4 w-4 text-heritage-charcoal-muted" />
            <Input
              name="q"
              defaultValue={queryText}
              placeholder={t.common.search}
              className="pl-9"
            />
          </div>
          <select
            name="type"
            defaultValue={typeFilter}
            className="h-10 rounded-md border border-heritage-gold/45 bg-white px-3 text-sm"
          >
            <option value="">All Formats</option>
            <option value="PHOTOGRAPH">Photographs</option>
            <option value="DOCUMENT">Documents</option>
            <option value="BOOK">Books</option>
            <option value="PUBLICATION">Publications</option>
            <option value="MEETING_RECORD">Meeting Records</option>
            <option value="VIDEO">Videos</option>
            <option value="HISTORICAL_EVENT">Historical Events</option>
          </select>
          <Button type="submit">{t.common.filter}</Button>
          {(queryText || typeFilter) && (
            <Button asChild variant="outline">
              <Link href="/archive">{t.common.reset}</Link>
            </Button>
          )}
        </form>

        {!ctx && (
          <p className="text-xs text-heritage-charcoal-muted">
            Showing public archive records. Sign in as an active member to view Member-tier historical records.
          </p>
        )}

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((doc) => (
            <Card key={doc.id} className="heritage-frame">
              <CardHeader>
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="gold">
                    <BookOpen className="mr-1 h-3 w-3" />
                    {doc.item_type}
                  </Badge>
                  <Badge variant="outline">
                    {doc.access_level !== 'PUBLIC' && (
                      <Lock className="mr-1 h-3 w-3" />
                    )}
                    {doc.access_level}
                  </Badge>
                </div>
                <CardTitle className="pt-2 text-base text-heritage-red">
                  {pickLocalized(doc as unknown as Record<string, unknown>, 'title', locale)}
                </CardTitle>
                <CardDescription>
                  {doc.event_year ? `Year: ${doc.event_year}` : ''}{' '}
                  {doc.source_credit ? `• ${doc.source_credit}` : ''}
                </CardDescription>
              </CardHeader>
              <CardContent className="text-xs leading-relaxed text-heritage-charcoal-muted">
                {pickLocalized(
                  doc as unknown as Record<string, unknown>,
                  'description',
                  locale
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </PublicShell>
  );
}
