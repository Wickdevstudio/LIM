import React from 'react';
import { Megaphone } from 'lucide-react';
import { PublicShell } from '@/components/layout/PublicShell';
import { SectionHeader } from '@/components/heritage/SectionHeader';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatDisplayDate, getDictionary, pickLocalized } from '@/i18n';
import { getServerLocale } from '@/i18n/server';
import { getLatestAnnouncements } from '@/lib/services/public-data';

export const dynamic = 'force-dynamic';

export default async function AnnouncementsPage() {
  const locale = getServerLocale();
  const t = getDictionary(locale);
  const announcements = await getLatestAnnouncements(30);

  return (
    <PublicShell>
      <div className="container max-w-4xl space-y-8 py-12">
        <SectionHeader eyebrow="Official Notices" title={t.nav.announcements} />

        <div className="space-y-4">
          {announcements.map((item) => (
            <Card key={item.id} className="border-l-4 border-l-heritage-red">
              <CardHeader className="pb-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge
                    variant={
                      item.priority === 'URGENT'
                        ? 'destructive'
                        : item.priority === 'IMPORTANT'
                        ? 'gold'
                        : 'outline'
                    }
                  >
                    <Megaphone className="mr-1 h-3 w-3" />
                    {item.priority}
                  </Badge>
                  <span className="text-xs text-heritage-charcoal-muted">
                    {formatDisplayDate(item.published_at, locale)}
                  </span>
                </div>
                <CardTitle className="pt-2 text-lg text-heritage-red">
                  {pickLocalized(item as unknown as Record<string, unknown>, 'title', locale)}
                </CardTitle>
              </CardHeader>
              <CardContent className="whitespace-pre-line text-sm leading-relaxed text-heritage-charcoal">
                {pickLocalized(item as unknown as Record<string, unknown>, 'content', locale)}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </PublicShell>
  );
}
