import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Calendar, Clock, MapPin, Users } from 'lucide-react';
import { PublicShell } from '@/components/layout/PublicShell';
import { EventRegisterButton } from '@/components/events/EventRegisterButton';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatDisplayDate, getDictionary, pickLocalized } from '@/i18n';
import { getServerLocale } from '@/i18n/server';
import { getAuthContext } from '@/lib/auth/rbac';
import { DEV_EVENTS } from '@/lib/dev-data';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import type { EventItem } from '@/types/domain';

export const dynamic = 'force-dynamic';

export default async function EventDetailPage({
  params,
}: {
  params: { slug: string };
}) {
  const locale = getServerLocale();
  const t = getDictionary(locale);
  const ctx = await getAuthContext();
  const supabase = createServerSupabaseClient();

  let event: EventItem | null = null;
  let registeredCount = 0;
  let alreadyRegistered = false;

  if (supabase) {
    const { data } = await supabase
      .from('events')
      .select('*')
      .eq('slug', params.slug)
      .is('deleted_at', null)
      .maybeSingle();

    event = (data as EventItem | null) ?? null;

    if (event) {
      const { count } = await supabase
        .from('event_registrations')
        .select('id', { count: 'exact', head: true })
        .eq('event_id', event.id)
        .in('status', ['REGISTERED', 'ATTENDED']);
      registeredCount = count ?? 0;

      if (ctx) {
        const { data: myReg } = await supabase
          .from('event_registrations')
          .select('id')
          .eq('event_id', event.id)
          .eq('profile_id', ctx.userId)
          .neq('status', 'CANCELLED')
          .maybeSingle();
        alreadyRegistered = Boolean(myReg);
      }
    }
  } else {
    event = DEV_EVENTS.find((e) => e.slug === params.slug) ?? null;
  }

  if (!event) notFound();

  const deadlinePassed = Boolean(
    event.registration_deadline &&
      new Date(event.registration_deadline).getTime() < Date.now()
  );
  const isClosed =
    event.status !== 'PUBLISHED' ||
    deadlinePassed ||
    Boolean(event.capacity && registeredCount >= event.capacity);

  return (
    <PublicShell>
      <div className="container max-w-5xl space-y-8 py-12">
        <Button asChild variant="ghost" size="sm">
          <Link href="/events">
            <ArrowLeft className="h-4 w-4" />
            {t.common.back}
          </Link>
        </Button>

        <div className="grid gap-8 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <div className="space-y-2">
              <Badge variant="gold">{event.status}</Badge>
              <h1 className="font-serif text-3xl font-bold text-heritage-red">
                {pickLocalized(event as unknown as Record<string, unknown>, 'title', locale)}
              </h1>
            </div>

            <Card className="heritage-frame">
              <CardContent className="whitespace-pre-line py-6 text-sm leading-relaxed text-heritage-charcoal sm:text-base">
                {pickLocalized(
                  event as unknown as Record<string, unknown>,
                  'description',
                  locale
                )}
              </CardContent>
            </Card>
          </div>

          <Card className="h-fit">
            <CardHeader>
              <CardTitle>Registration Info</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div className="flex items-start gap-2">
                <Calendar className="mt-0.5 h-4 w-4 text-heritage-red" />
                <div>
                  <p className="font-medium">Start</p>
                  <p className="text-heritage-charcoal-muted">
                    {formatDisplayDate(event.start_at, locale)}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 text-heritage-red" />
                <div>
                  <p className="font-medium">Location</p>
                  <p className="text-heritage-charcoal-muted">
                    {pickLocalized(
                      event as unknown as Record<string, unknown>,
                      'location',
                      locale
                    )}
                  </p>
                </div>
              </div>
              {event.registration_deadline && (
                <div className="flex items-start gap-2">
                  <Clock className="mt-0.5 h-4 w-4 text-heritage-red" />
                  <div>
                    <p className="font-medium">Deadline</p>
                    <p className="text-heritage-charcoal-muted">
                      {formatDisplayDate(event.registration_deadline, locale)}
                    </p>
                  </div>
                </div>
              )}
              {event.capacity && (
                <div className="flex items-start gap-2">
                  <Users className="mt-0.5 h-4 w-4 text-heritage-red" />
                  <div>
                    <p className="font-medium">Capacity</p>
                    <p className="text-heritage-charcoal-muted">
                      {registeredCount} / {event.capacity}
                    </p>
                  </div>
                </div>
              )}

              <div className="border-t border-heritage-gold/25 pt-4">
                <EventRegisterButton
                  eventId={event.id}
                  isAuthenticated={Boolean(ctx)}
                  alreadyRegistered={alreadyRegistered}
                  isClosed={isClosed}
                />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </PublicShell>
  );
}
