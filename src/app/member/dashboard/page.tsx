import React from 'react';
import { redirect } from 'next/navigation';
import { PublicShell } from '@/components/layout/PublicShell';
import { MemberPortalClient } from '@/components/member/MemberPortalClient';
import { getAuthContext } from '@/lib/auth/rbac';
import { signVerificationToken } from '@/lib/security/qr';
import { getLatestAnnouncements, getUpcomingEvents } from '@/lib/services/public-data';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import type { MembershipApplication } from '@/types/domain';

export const dynamic = 'force-dynamic';

export default async function MemberDashboardPage() {
  const ctx = await getAuthContext();
  if (!ctx) {
    redirect('/member/login?next=/member/dashboard');
  }

  const supabase = createServerSupabaseClient();
  const [upcomingEvents, announcements] = await Promise.all([
    getUpcomingEvents(5),
    getLatestAnnouncements(5),
  ]);

  let application: MembershipApplication | null = null;
  let address: { address_line: string; province: string; postal_code: string | null } | null =
    null;
  let phone: string | null = null;
  let lineId: string | null = null;
  let eventRegistrations: Array<{
    id: string;
    status: string;
    guest_count: number;
    events: {
      slug: string;
      title_th: string;
      title_zh: string | null;
      title_en: string | null;
      start_at: string;
    } | null;
  }> = [];
  let scholarshipApps: Array<{
    id: string;
    status: string;
    scholarships: { title_th: string; academic_year: string } | null;
  }> = [];
  let notifications: Array<{
    id: string;
    title_th: string;
    title_zh: string | null;
    title_en: string | null;
    body_th: string;
    body_zh: string | null;
    body_en: string | null;
    is_read: boolean;
    created_at: string;
  }> = [];

  if (supabase) {
    const [{ data: appRow }, { data: regRows }, { data: schRows }, { data: notifRows }] =
      await Promise.all([
        supabase
          .from('membership_applications')
          .select('*')
          .eq('profile_id', ctx.userId)
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle(),
        supabase
          .from('event_registrations')
          .select('id, status, guest_count, events(slug, title_th, title_zh, title_en, start_at)')
          .eq('profile_id', ctx.userId)
          .order('created_at', { ascending: false })
          .limit(10),
        supabase
          .from('scholarship_applications')
          .select('id, status, scholarships(title_th, academic_year)')
          .eq('profile_id', ctx.userId)
          .order('created_at', { ascending: false }),
        supabase
          .from('notifications')
          .select('*')
          .eq('user_id', ctx.userId)
          .order('created_at', { ascending: false })
          .limit(10),
      ]);

    application = (appRow as MembershipApplication | null) ?? null;
    eventRegistrations = (regRows as unknown as typeof eventRegistrations) ?? [];
    scholarshipApps = (schRows as unknown as typeof scholarshipApps) ?? [];
    notifications = (notifRows as typeof notifications) ?? [];

    if (ctx.member) {
      const [{ data: addrRow }, { data: contactRows }] = await Promise.all([
        supabase
          .from('member_addresses')
          .select('address_line, province, postal_code')
          .eq('member_id', ctx.member.id)
          .eq('is_primary', true)
          .maybeSingle(),
        supabase
          .from('member_contacts')
          .select('contact_type, contact_value')
          .eq('member_id', ctx.member.id),
      ]);
      address = addrRow ?? null;
      phone =
        contactRows?.find((c) => c.contact_type === 'MOBILE' || c.contact_type === 'PHONE')
          ?.contact_value ?? null;
      lineId =
        contactRows?.find((c) => c.contact_type === 'LINE')?.contact_value ?? null;
    }
  }

  const signedToken = ctx.member?.verification_token
    ? signVerificationToken(ctx.member.verification_token)
    : null;

  return (
    <PublicShell>
      <div className="container py-10">
        <MemberPortalClient
          email={ctx.email}
          member={ctx.member}
          signedToken={signedToken}
          application={application}
          address={address}
          phone={phone}
          lineId={lineId}
          eventRegistrations={eventRegistrations}
          upcomingEvents={upcomingEvents}
          announcements={announcements}
          scholarshipApps={scholarshipApps}
          notifications={notifications}
        />
      </div>
    </PublicShell>
  );
}
