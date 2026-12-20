import React from 'react';
import { AdminCrudPanel } from '@/components/admin/AdminCrudPanel';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { requirePermission } from '@/lib/auth/rbac';
import { createServerSupabaseClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export default async function AdminEventsPage() {
  await requirePermission('events:manage');
  const supabase = createServerSupabaseClient();

  let events: Array<Record<string, unknown>> = [];
  let registrations: Array<{
    id: string;
    status: string;
    guest_count: number;
    created_at: string;
    events: { title_th: string } | null;
    profiles: { display_name: string | null; email: string | null } | null;
  }> = [];

  if (supabase) {
    const [evRes, regRes] = await Promise.all([
      supabase
        .from('events')
        .select('*')
        .is('deleted_at', null)
        .order('start_at', { ascending: false })
        .limit(30),
      supabase
        .from('event_registrations')
        .select('id, status, guest_count, created_at, events(title_th), profiles(display_name, email)')
        .order('created_at', { ascending: false })
        .limit(30),
    ]);
    events = (evRes.data as Array<Record<string, unknown>>) ?? [];
    registrations = (regRes.data as unknown as typeof registrations) ?? [];
  }

  return (
    <div className="space-y-8">
      <AdminCrudPanel
        entity="events"
        title="Event Management & Registrations"
        subtitle="Create calendar events, configure capacity limits, and track member registrations."
        records={events}
        statusActions={[
          { status: 'PUBLISHED', label: 'Publish' },
          { status: 'COMPLETED', label: 'Complete' },
          { status: 'CANCELLED', label: 'Cancel' },
        ]}
        fields={[
          { name: 'slug', label: 'Slug *', type: 'text', required: true },
          {
            name: 'status',
            label: 'Status *',
            type: 'select',
            required: true,
            defaultValue: 'DRAFT',
            options: [
              { value: 'DRAFT', label: 'DRAFT' },
              { value: 'PUBLISHED', label: 'PUBLISHED' },
              { value: 'CANCELLED', label: 'CANCELLED' },
              { value: 'COMPLETED', label: 'COMPLETED' },
            ],
          },
          { name: 'title_th', label: 'Title (TH) *', type: 'text', required: true },
          { name: 'title_zh', label: 'Title (ZH)', type: 'text' },
          { name: 'title_en', label: 'Title (EN)', type: 'text' },
          { name: 'location_th', label: 'Location (TH) *', type: 'text', required: true },
          { name: 'start_at', label: 'Start Date/Time *', type: 'datetime-local', required: true },
          { name: 'end_at', label: 'End Date/Time *', type: 'datetime-local', required: true },
          { name: 'registration_deadline', label: 'Registration Deadline', type: 'datetime-local' },
          { name: 'capacity', label: 'Capacity', type: 'number' },
          { name: 'description_th', label: 'Description (TH) *', type: 'textarea', required: true },
          { name: 'requires_membership', label: 'Active Members Only', type: 'checkbox' },
        ]}
      />

      <Card>
        <CardHeader>
          <CardTitle className="text-base text-heritage-red">
            Recent Event Registrations
          </CardTitle>
        </CardHeader>
        <CardContent className="divide-y divide-heritage-gold/20 p-0 text-sm">
          {(registrations ?? []).length === 0 ? (
            <p className="p-6 text-heritage-charcoal-muted">No event registrations yet.</p>
          ) : (
            (registrations ?? []).map((r) => {
              const ev = r.events as unknown as { title_th: string } | null;
              const prof = r.profiles as unknown as { display_name: string; email: string } | null;
              return (
                <div key={r.id} className="flex items-center justify-between px-6 py-3">
                  <div>
                    <p className="font-medium">{prof?.display_name || prof?.email}</p>
                    <p className="text-xs text-heritage-charcoal-muted">
                      {ev?.title_th} • Guests: {r.guest_count}
                    </p>
                  </div>
                  <Badge variant="gold">{r.status}</Badge>
                </div>
              );
            })
          )}
        </CardContent>
      </Card>
    </div>
  );
}
