import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getAuthContext } from '@/lib/auth/rbac';
import { recordAuditLog } from '@/lib/services/audit';
import { createServerSupabaseClient } from '@/lib/supabase/server';

const bodySchema = z.object({
  guest_count: z.coerce.number().int().min(0).max(5).default(0),
  notes: z.string().trim().max(500).optional(),
});

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  const ctx = await getAuthContext();
  if (!ctx) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  }

  const supabase = createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ error: 'Database not configured' }, { status: 503 });
  }

  const json = await request.json().catch(() => ({}));
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
  }

  const { data: event } = await supabase
    .from('events')
    .select('*')
    .eq('id', params.id)
    .is('deleted_at', null)
    .maybeSingle();

  if (!event || event.status !== 'PUBLISHED') {
    return NextResponse.json({ error: 'Event is not open for registration' }, { status: 404 });
  }

  if (
    event.registration_deadline &&
    new Date(event.registration_deadline).getTime() < Date.now()
  ) {
    return NextResponse.json({ error: 'Registration deadline has passed' }, { status: 400 });
  }

  if (event.requires_membership && ctx.member?.status !== 'ACTIVE') {
    return NextResponse.json(
      { error: 'Active approved membership is required for this event' },
      { status: 403 }
    );
  }

  let regStatus: 'REGISTERED' | 'WAITLISTED' = 'REGISTERED';
  if (event.capacity) {
    const { count } = await supabase
      .from('event_registrations')
      .select('id', { count: 'exact', head: true })
      .eq('event_id', event.id)
      .in('status', ['REGISTERED', 'ATTENDED']);

    if ((count ?? 0) >= event.capacity) {
      regStatus = 'WAITLISTED';
    }
  }

  const { data: registration, error } = await supabase
    .from('event_registrations')
    .upsert(
      {
        event_id: event.id,
        profile_id: ctx.userId,
        member_id: ctx.member?.id ?? null,
        status: regStatus,
        guest_count: parsed.data.guest_count,
        notes: parsed.data.notes ?? null,
      },
      { onConflict: 'event_id,profile_id' }
    )
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  await recordAuditLog({
    actorId: ctx.userId,
    action: 'EVENT_REGISTER',
    entityType: 'event_registration',
    entityId: registration.id,
    branchId: event.branch_id,
    afterData: { event_id: event.id, status: regStatus },
  });

  return NextResponse.json({ status: regStatus, registration });
}
