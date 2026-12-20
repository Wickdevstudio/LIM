import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Calendar } from 'lucide-react';
import { PublicShell } from '@/components/layout/PublicShell';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { formatDisplayDate, getDictionary, pickLocalized } from '@/i18n';
import { getServerLocale } from '@/i18n/server';
import { DEV_NEWS } from '@/lib/dev-data';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import type { NewsArticle } from '@/types/domain';

export const dynamic = 'force-dynamic';

export default async function NewsDetailPage({
  params,
}: {
  params: { slug: string };
}) {
  const locale = getServerLocale();
  const t = getDictionary(locale);
  const supabase = createServerSupabaseClient();

  let article: NewsArticle | null = null;
  if (supabase) {
    const { data } = await supabase
      .from('news')
      .select('*')
      .eq('slug', params.slug)
      .eq('status', 'PUBLISHED')
      .is('deleted_at', null)
      .maybeSingle();
    article = (data as NewsArticle | null) ?? null;
  } else {
    article = DEV_NEWS.find((n) => n.slug === params.slug) ?? null;
  }

  if (!article) notFound();

  return (
    <PublicShell>
      <article className="container max-w-4xl space-y-6 py-12">
        <Button asChild variant="ghost" size="sm">
          <Link href="/news">
            <ArrowLeft className="h-4 w-4" />
            {t.common.back}
          </Link>
        </Button>

        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2 text-xs text-heritage-charcoal-muted">
            <Calendar className="h-3.5 w-3.5 text-heritage-red" />
            <span>{formatDisplayDate(article.published_at, locale)}</span>
            {article.tags.map((tag) => (
              <Badge key={tag} variant="outline">
                #{tag}
              </Badge>
            ))}
          </div>
          <h1 className="font-serif text-3xl font-bold leading-tight text-heritage-red">
            {pickLocalized(article as unknown as Record<string, unknown>, 'title', locale)}
          </h1>
        </div>

        <Card className="heritage-frame">
          <CardContent className="whitespace-pre-line py-8 text-base leading-relaxed text-heritage-charcoal">
            {pickLocalized(article as unknown as Record<string, unknown>, 'content', locale)}
          </CardContent>
        </Card>
      </article>
    </PublicShell>
  );
}
