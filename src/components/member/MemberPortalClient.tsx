'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Bell,
  Calendar,
  Download,
  Edit3,
  FileWarning,
  GraduationCap,
  LogOut,
  User,
} from 'lucide-react';
import { DigitalMemberCard } from '@/components/member/DigitalMemberCard';
import { useLocale } from '@/components/providers/LocaleProvider';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Label, Textarea } from '@/components/ui/input';
import { formatDisplayDate, pickLocalized } from '@/i18n';
import { createClient } from '@/lib/supabase/client';
import type {
  AnnouncementItem,
  EventItem,
  MemberRecord,
  MembershipApplication,
} from '@/types/domain';

interface Props {
  email: string | null;
  member: MemberRecord | null;
  signedToken: string | null;
  application: MembershipApplication | null;
  address: { address_line: string; province: string; postal_code: string | null } | null;
  phone: string | null;
  lineId: string | null;
  eventRegistrations: Array<{
    id: string;
    status: string;
    guest_count: number;
    events: { slug: string; title_th: string; title_zh: string | null; title_en: string | null; start_at: string } | null;
  }>;
  upcomingEvents: EventItem[];
  announcements: AnnouncementItem[];
  scholarshipApps: Array<{
    id: string;
    status: string;
    academic_year?: string;
    scholarships: { title_th: string; academic_year: string } | null;
  }>;
  notifications: Array<{
    id: string;
    title_th: string;
    title_zh: string | null;
    title_en: string | null;
    body_th: string;
    body_zh: string | null;
    body_en: string | null;
    is_read: boolean;
    created_at: string;
  }>;
}

export function MemberPortalClient(props: Props) {
  const { locale, t } = useLocale();
  const router = useRouter();
  const [phone, setPhone] = useState(props.phone ?? '');
  const [lineId, setLineId] = useState(props.lineId ?? '');
  const [addressLine, setAddressLine] = useState(props.address?.address_line ?? '');
  const [province, setProvince] = useState(props.address?.province ?? '');
  const [postalCode, setPostalCode] = useState(props.address?.postal_code ?? '');
  const [showNameOnQr, setShowNameOnQr] = useState(
    props.member?.privacy_show_name_on_qr ?? true
  );
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState<string | null>(null);

  const [corrField, setCorrField] = useState('thai_name');
  const [corrValue, setCorrValue] = useState('');
  const [corrReason, setCorrReason] = useState('');
  const [corrMsg, setCorrMsg] = useState<string | null>(null);

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/');
    router.refresh();
  }

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSavingProfile(true);
    setProfileMsg(null);
    const res = await fetch('/api/member/profile', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        phone,
        line_id: lineId,
        address_line: addressLine,
        province,
        postal_code: postalCode,
        privacy_show_name_on_qr: showNameOnQr,
      }),
    });
    const json = await res.json();
    setProfileMsg(res.ok ? 'Profile updated.' : json.error || 'Update failed');
    setSavingProfile(false);
    router.refresh();
  }

  async function handleSubmitCorrection(e: React.FormEvent) {
    e.preventDefault();
    setCorrMsg(null);
    const res = await fetch('/api/member/corrections', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        field_name: corrField,
        requested_value: corrValue,
        reason: corrReason,
      }),
    });
    const json = await res.json();
    if (res.ok) {
      setCorrMsg('Correction request submitted for Registrar approval.');
      setCorrValue('');
      setCorrReason('');
    } else {
      setCorrMsg(json.error || 'Failed to submit request');
    }
  }

  return (
    <div className="space-y-8">
      {/* Top Welcome Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-heritage-gold/40 bg-white p-6 shadow-card">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-heritage-gold-dark">
            {t.nav.memberPortal}
          </p>
          <h1 className="font-serif text-2xl font-bold text-heritage-red">
            {props.member
              ? `${props.member.thai_first_name} ${props.member.thai_last_name}`
              : props.email ?? 'Member'}
          </h1>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <Badge variant={props.member?.status === 'ACTIVE' ? 'success' : 'gold'}>
              Membership: {props.member?.status ?? 'APPLICATION_PENDING'}
            </Badge>
            {props.member?.member_code && (
              <Badge variant="outline">ID: {props.member.member_code}</Badge>
            )}
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline" size="sm">
            <a href="/api/member/export" download>
              <Download className="h-4 w-4" />
              PDPA Data Export
            </a>
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={handleLogout}>
            <LogOut className="h-4 w-4" />
            {t.nav.logout}
          </Button>
        </div>
      </div>

      {/* Membership Application Status (if not yet active or tracking application) */}
      {props.application && !props.member && (
        <Card className="border-heritage-red/30">
          <CardHeader>
            <CardTitle>{t.membership.workflowTitle}</CardTitle>
            <CardDescription>
              Submitted: {formatDisplayDate(props.application.submitted_at, locale)}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex flex-wrap gap-2">
              {(['DRAFT', 'SUBMITTED', 'UNDER_REVIEW', 'APPROVED'] as const).map((step) => (
                <Badge
                  key={step}
                  variant={props.application?.status === step ? 'default' : 'outline'}
                >
                  {t.membership.steps[step]}
                </Badge>
              ))}
              {props.application.status === 'NEEDS_CORRECTION' && (
                <Badge variant="warning">{t.membership.steps.NEEDS_CORRECTION}</Badge>
              )}
              {props.application.status === 'REJECTED' && (
                <Badge variant="destructive">{t.membership.steps.REJECTED}</Badge>
              )}
            </div>
            {props.application.correction_notes && (
              <Alert variant="warning">
                Registrar Correction Notes: {props.application.correction_notes}
              </Alert>
            )}
            {props.application.rejection_reason && (
              <Alert variant="error">
                Rejection Reason: {props.application.rejection_reason}
              </Alert>
            )}
          </CardContent>
        </Card>
      )}

      {!props.application && !props.member && (
        <Alert variant="info" className="flex flex-wrap items-center justify-between gap-3">
          <span>You have not submitted a membership application yet.</span>
          <Button asChild size="sm">
            <Link href="/member/register">Complete Membership Application</Link>
          </Button>
        </Alert>
      )}

      {/* Digital Membership Card */}
      {props.member && props.signedToken && (
        <DigitalMemberCard
          member={props.member}
          signedVerificationToken={props.signedToken}
        />
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Editable Contact & Privacy Info */}
        {props.member && (
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2 text-heritage-red">
                <User className="h-5 w-5" />
                <CardTitle>Permitted Profile & Contact Info</CardTitle>
              </div>
              <CardDescription>
                Update your contact details and digital QR display preference.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {profileMsg && <Alert variant="info" className="mb-3">{profileMsg}</Alert>}
              <form onSubmit={handleSaveProfile} className="space-y-3">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1">
                    <Label>Phone</Label>
                    <Input value={phone} onChange={(e) => setPhone(e.target.value)} required />
                  </div>
                  <div className="space-y-1">
                    <Label>LINE ID</Label>
                    <Input value={lineId} onChange={(e) => setLineId(e.target.value)} />
                  </div>
                </div>
                <div className="space-y-1">
                  <Label>Address</Label>
                  <Input
                    value={addressLine}
                    onChange={(e) => setAddressLine(e.target.value)}
                    required
                  />
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1">
                    <Label>Province</Label>
                    <Input
                      value={province}
                      onChange={(e) => setProvince(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <Label>Postal Code</Label>
                    <Input
                      value={postalCode}
                      onChange={(e) => setPostalCode(e.target.value)}
                    />
                  </div>
                </div>
                <label className="flex items-center gap-2 pt-1 text-xs">
                  <input
                    type="checkbox"
                    checked={showNameOnQr}
                    onChange={(e) => setShowNameOnQr(e.target.checked)}
                  />
                  <span>Display my name on QR verification check (ID & status always shown)</span>
                </label>
                <Button type="submit" size="sm" disabled={savingProfile}>
                  <Edit3 className="h-4 w-4" />
                  {savingProfile ? t.common.loading : t.common.save}
                </Button>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Restricted Info Correction Request */}
        {props.member && (
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2 text-heritage-red">
                <FileWarning className="h-5 w-5" />
                <CardTitle>Request Restricted Record Correction</CardTitle>
              </div>
              <CardDescription>
                Changes to legal names, branch assignment, or generation require Registrar review.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {corrMsg && <Alert variant="info" className="mb-3">{corrMsg}</Alert>}
              <form onSubmit={handleSubmitCorrection} className="space-y-3">
                <div className="space-y-1">
                  <Label>Field to Correct</Label>
                  <select
                    value={corrField}
                    onChange={(e) => setCorrField(e.target.value)}
                    className="flex h-10 w-full rounded-md border border-heritage-gold/45 bg-white px-3 text-sm"
                  >
                    <option value="thai_name">Thai Full Name</option>
                    <option value="chinese_name">Chinese Name</option>
                    <option value="english_name">English Full Name</option>
                    <option value="branch">Family Branch</option>
                    <option value="generation">Generation</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <Label>Requested New Value</Label>
                  <Input
                    required
                    value={corrValue}
                    onChange={(e) => setCorrValue(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <Label>Reason / Supporting Note</Label>
                  <Textarea
                    required
                    value={corrReason}
                    onChange={(e) => setCorrReason(e.target.value)}
                  />
                </div>
                <Button type="submit" size="sm" variant="outline">
                  Submit Correction Request
                </Button>
              </form>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Events, Scholarships & Notifications */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2 text-heritage-red">
              <Calendar className="h-5 w-5" />
              <CardTitle className="text-base">My Event Registrations</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            {props.eventRegistrations.length === 0 ? (
              <p className="text-heritage-charcoal-muted">No event registrations yet.</p>
            ) : (
              props.eventRegistrations.map((r) => (
                <div key={r.id} className="rounded border border-heritage-gold/25 p-3">
                  <p className="font-semibold text-heritage-red">
                    {r.events
                      ? pickLocalized(r.events as unknown as Record<string, unknown>, 'title', locale)
                      : 'Event'}
                  </p>
                  <div className="mt-1 flex items-center justify-between">
                    <span>{formatDisplayDate(r.events?.start_at, locale)}</span>
                    <Badge variant="gold">{r.status}</Badge>
                  </div>
                </div>
              ))
            )}
            <Button asChild variant="link" size="sm" className="px-0">
              <Link href="/events">Browse Upcoming Events</Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2 text-heritage-red">
              <GraduationCap className="h-5 w-5" />
              <CardTitle className="text-base">Scholarship Applications</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            {props.scholarshipApps.length === 0 ? (
              <p className="text-heritage-charcoal-muted">No scholarship applications submitted.</p>
            ) : (
              props.scholarshipApps.map((s) => (
                <div key={s.id} className="rounded border border-heritage-gold/25 p-3">
                  <p className="font-semibold">{s.scholarships?.title_th}</p>
                  <div className="mt-1 flex justify-between">
                    <span>{s.scholarships?.academic_year}</span>
                    <Badge variant="outline">{s.status}</Badge>
                  </div>
                </div>
              ))
            )}
            <Button asChild variant="link" size="sm" className="px-0">
              <Link href="/scholarships">View Scholarship Programs</Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2 text-heritage-red">
              <Bell className="h-5 w-5" />
              <CardTitle className="text-base">Notifications & Announcements</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            {props.notifications.map((n) => (
              <div key={n.id} className="rounded border border-heritage-gold/25 bg-heritage-ivory/40 p-3">
                <p className="font-semibold text-heritage-red">
                  {pickLocalized(n as unknown as Record<string, unknown>, 'title', locale)}
                </p>
                <p className="mt-0.5 text-heritage-charcoal-muted">
                  {pickLocalized(n as unknown as Record<string, unknown>, 'body', locale)}
                </p>
              </div>
            ))}
            {props.announcements.slice(0, 2).map((a) => (
              <div key={a.id} className="rounded border border-heritage-gold/25 p-3">
                <Badge variant="gold" className="mb-1 text-[10px]">{a.priority}</Badge>
                <p className="font-medium">
                  {pickLocalized(a as unknown as Record<string, unknown>, 'title', locale)}
                </p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
