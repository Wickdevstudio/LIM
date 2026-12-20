import React from 'react';
import Link from 'next/link';
import { Newspaper, Search, Star } from 'lucide-react';
import { PublicShell } from '@/components/layout/PublicShell';
import { SectionHeader } from '@/components/heritage/SectionHeader';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { formatDisplayDate, getDictionary, pickLocalized } from '@/i18n';
import { getServerLocale } from '@/i18n/server';
import { DEV_NEWS } from '@/lib/dev-data';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { getPaginationRange } from '@/lib/utils';
import type { NewsArticle } from '@/types/domain';

export const dynamic = 'force-dynamic';

export default async function NewsPage({
  searchParams,
}: {
  searchParams?: { q?: string; tag?: string; page?: string };
}) {
  const locale = getServerLocale();
  const t = getDictionary(locale);
  const queryText = searchParams?.q?.trim() ?? '';
  const tagFilter = searchParams?.tag?.trim() ?? '';
  const currentPage = Number(searchParams?.page ?? '1') || 1;
  const pageSize = 9;
  const { from, to } = getPaginationRange(currentPage, pageSize);

  const supabase = createServerSupabaseClient();
  let items: NewsArticle[] = [];
  let totalCount = 0;

  if (supabase) {
    let q = supabase
      .from('news')
      .select('*', { count: 'exact' })
      .is('deleted_at', null)
      .eq('status', 'PUBLISHED')
      .order('is_featured', { ascending: false })
      .order('published_at', { ascending: false })
      .range(from, to);

    if (queryText) {
      q = q.or(
        `title_th.ilike.%${queryText}%,title_zh.ilike.%${queryText}%,title_en.ilike.%${queryText}%`
      );
    }
    if (tagFilter) {
      q = q.contains('tags', [tagFilter]);
    }

    const { data, count } = await q;
    items = (data as NewsArticle[]) ?? [];
    totalCount = count ?? 0;
  } else {
    items = DEV_NEWS.filter((n) => {
      const matchesQ =
        !queryText ||
        [n.title_th, n.title_zh, n.title_en]
          .filter(Boolean)
          .some((s) => s!.toLowerCase().includes(queryText.toLowerCase()));
      const matchesTag = !tagFilter || n.tags.includes(tagFilter);
      return matchesQ && matchesTag;
    });
    totalCount = items.length;
  }

  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));

  return (
    <PublicShell>
      <div className="container space-y-8 py-12">
        <SectionHeader eyebrow="Newsroom" title={t.nav.news} />

        <form className="flex flex-wrap gap-3" method="get">
          <div className="relative min-w-[240px] flex-1">
            <Search className="absolute left-3 top-3 h-4 w-4 text-heritage-charcoal-muted" />
            <Input
              name="q"
              defaultValue={queryText}
              placeholder={t.common.search}
              className="pl-9"
            />
          </div>
          {tagFilter && <input type="hidden" name="tag" value={tagFilter} />}
          <Button type="submit">{t.common.search}</Button>
          {(queryText || tagFilter) && (
            <Button asChild variant="outline">
              <Link href="/news">{t.common.reset}</Link>
            </Button>
          )}
        </form>

        {items.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center text-sm text-heritage-charcoal-muted">
              {t.common.noData}
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((article) => (
              <Card key={article.id} className="flex flex-col justify-between">
                <CardHeader>
                  <div className="flex items-center justify-between gap-2 text-xs text-heritage-charcoal-muted">
                    <span className="inline-flex items-center gap-1">
                      <Newspaper className="h-3.5 w-3.5 text-heritage-red" />
                      {formatDisplayDate(article.published_at, locale)}
                    </span>
                    {article.is_featured && (
                      <Badge variant="gold">
                        <Star className="mr-1 h-3 w-3" />
                        Featured
                      </Badge>
                    )}
                  </div>
                  <CardTitle className="pt-2 text-lg text-heritage-red">
                    <Link href={`/news/${article.slug}`} className="hover:underline">
                      {pickLocalized(article as unknown as Record<string, unknown>, 'title', locale)}
                    </Link>
                  </CardTitle>
                  <CardDescription className="line-clamp-3">
                    {pickLocalized(article as unknown as Record<string, unknown>, 'excerpt', locale)}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex flex-wrap gap-1.5">
                    {article.tags.map((tag) => (
                      <Link key={tag} href={`/news?tag=${encodeURIComponent(tag)}`}>
                        <Badge variant="outline" className="text-[11px]">
                          #{tag}
                        </Badge>
                      </Link>
                    ))}
                  </div>
                  <Button asChild variant="link" className="px-0">
                    <Link href={`/news/${article.slug}`}>{t.common.readMore}</Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-3 pt-4">
            <Button
              asChild
              variant="outline"
              size="sm"
              disabled={currentPage <= 1}
            >
              <Link
                href={`/news?page=${Math.max(1, currentPage - 1)}${
                  queryText ? `&q=${encodeURIComponent(queryText)}` : ''
                }`}
              >
                {t.common.previous}
              </Link>
            </Button>
            <span className="text-xs text-heritage-charcoal-muted">
              {currentPage} / {totalPages}
            </span>
            <Button
              asChild
              variant="outline"
              size="sm"
              disabled={currentPage >= totalPages}
            >
              <Link
                href={`/news?page=${Math.min(totalPages, currentPage + 1)}${
                  queryText ? `&q=${encodeURIComponent(queryText)}` : ''
                }`}
              >
                {t.common.next}
              </Link>
            </Button>
          </div>
        )}
      </div>
    </PublicShell>
  );
}
