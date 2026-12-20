'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Calendar as CalendarIcon, List, MapPin, Users } from 'lucide-react';
import { useLocale } from '@/components/providers/LocaleProvider';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { formatDisplayDate, pickLocalized } from '@/i18n';
import type { EventItem } from '@/types/domain';

export function EventCalendarClient({ events }: { events: EventItem[] }) {
  const { locale, t } = useLocale();
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');

  // Group events by YYYY-MM for calendar overview
  const grouped = events.reduce<Record<string, EventItem[]>>((acc, ev) => {
    const key = ev.start_at.slice(0, 7);
    if (!acc[key]) acc[key] = [];
    acc[key].push(ev);
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-end gap-2">
        <Button
          type="button"
          size="sm"
          variant={viewMode === 'list' ? 'default' : 'outline'}
          onClick={() => setViewMode('list')}
        >
          <List className="h-4 w-4" />
          List
        </Button>
        <Button
          type="button"
          size="sm"
          variant={viewMode === 'calendar' ? 'default' : 'outline'}
          onClick={() => setViewMode('calendar')}
        >
          <CalendarIcon className="h-4 w-4" />
          Calendar
        </Button>
      </div>

      {events.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-sm text-heritage-charcoal-muted">
            {t.common.noData}
          </CardContent>
        </Card>
      ) : viewMode === 'list' ? (
        <div className="grid gap-5 md:grid-cols-2">
          {events.map((ev) => (
            <Card key={ev.id} className="flex flex-col justify-between">
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge variant="gold">
                    <CalendarIcon className="mr-1 h-3 w-3" />
                    {formatDisplayDate(ev.start_at, locale)}
                  </Badge>
                  <Badge variant="outline">{ev.status}</Badge>
                </div>
                <CardTitle className="pt-2 text-lg text-heritage-red">
                  <Link href={`/events/${ev.slug}`} className="hover:underline">
                    {pickLocalized(ev as unknown as Record<string, unknown>, 'title', locale)}
                  </Link>
                </CardTitle>
                <CardDescription className="line-clamp-2">
                  {pickLocalized(ev as unknown as Record<string, unknown>, 'description', locale)}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 text-xs text-heritage-charcoal-muted">
                <div className="flex items-start gap-2">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-heritage-red" />
                  <span>
                    {pickLocalized(ev as unknown as Record<string, unknown>, 'location', locale)}
                  </span>
                </div>
                {ev.capacity && (
                  <div className="flex items-center gap-2">
                    <Users className="h-3.5 w-3.5 text-heritage-red" />
                    <span>Capacity: {ev.capacity}</span>
                  </div>
                )}
                <Button asChild size="sm" className="w-full">
                  <Link href={`/events/${ev.slug}`}>{t.common.readMore}</Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="space-y-6">
          {Object.entries(grouped).map(([monthKey, monthEvents]) => (
            <Card key={monthKey}>
              <CardHeader className="border-b border-heritage-gold/25 bg-heritage-ivory/60 py-3">
                <CardTitle className="text-base text-heritage-red">{monthKey}</CardTitle>
              </CardHeader>
              <CardContent className="divide-y divide-heritage-gold/20 p-0">
                {monthEvents.map((ev) => (
                  <div
                    key={ev.id}
                    className="flex flex-wrap items-center justify-between gap-3 px-6 py-4"
                  >
                    <div>
                      <p className="text-xs font-semibold text-heritage-gold-dark">
                        {formatDisplayDate(ev.start_at, locale)}
                      </p>
                      <Link
                        href={`/events/${ev.slug}`}
                        className="font-serif text-base font-semibold text-heritage-red hover:underline"
                      >
                        {pickLocalized(ev as unknown as Record<string, unknown>, 'title', locale)}
                      </Link>
                      <p className="text-xs text-heritage-charcoal-muted">
                        {pickLocalized(ev as unknown as Record<string, unknown>, 'location', locale)}
                      </p>
                    </div>
                    <Button asChild size="sm" variant="outline">
                      <Link href={`/events/${ev.slug}`}>{t.common.readMore}</Link>
                    </Button>
                  </div>
                ))}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
