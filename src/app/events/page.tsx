import React from 'react';
import { PublicShell } from '@/components/layout/PublicShell';
import { SectionHeader } from '@/components/heritage/SectionHeader';
import { EventCalendarClient } from '@/components/events/EventCalendarClient';
import { getDictionary } from '@/i18n';
import { getServerLocale } from '@/i18n/server';
import { getUpcomingEvents } from '@/lib/services/public-data';

export const dynamic = 'force-dynamic';

export default async function EventsPage() {
  const locale = getServerLocale();
  const t = getDictionary(locale);
  const events = await getUpcomingEvents(50);

  return (
    <PublicShell>
      <div className="container space-y-8 py-12">
        <SectionHeader eyebrow="Association Calendar" title={t.nav.events} />
        <EventCalendarClient events={events} />
      </div>
    </PublicShell>
  );
}
