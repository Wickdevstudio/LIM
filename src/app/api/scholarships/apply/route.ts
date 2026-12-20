import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getAuthContext } from '@/lib/auth/rbac';
import { recordAuditLog } from '@/lib/services/audit';
import { createServerSupabaseClient } from '@/lib/supabase/server';

const applySchema = z.object({
  scholarship_id: z.string().uuid(),
  applicant_name: z.string().trim().min(2).max(160),
  education_level: z.string().trim().min(2).max(100),
  institution: z.string().trim().min(2).max(180),
  gpa: z.number().min(0).max(4).nullable().optional(),
  statement: z.string().trim().min(10).max(3000),
});

export async function POST(request: Request) {
  const ctx = await getAuthContext();
  if (!ctx || !ctx.member || ctx.member.status !== 'ACTIVE') {
    return NextResponse.json(
      { error: 'Active approved membership is required' },
      { status: 403 }
    );
  }

  const supabase = createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ error: 'Database not configured' }, { status: 503 });
  }

  const body = await request.json().catch(() => ({}));
  const parsed = applySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Validation failed' }, { status: 400 });
  }

  const { data: scholarship } = await supabase
    .from('scholarships')
    .select('id, status')
    .eq('id', parsed.data.scholarship_id)
    .maybeSingle();

  if (!scholarship || scholarship.status !== 'OPEN') {
    return NextResponse.json(
      { error: 'Scholarship program is not currently open' },
      { status: 400 }
    );
  }

  const { data, error } = await supabase
    .from('scholarship_applications')
    .insert({
      scholarship_id: parsed.data.scholarship_id,
      member_id: ctx.member.id,
      profile_id: ctx.userId,
      applicant_name: parsed.data.applicant_name,
      education_level: parsed.data.education_level,
      institution: parsed.data.institution,
      gpa: parsed.data.gpa ?? null,
      statement: parsed.data.statement,
      status: 'SUBMITTED',
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  await recordAuditLog({
    actorId: ctx.userId,
    action: 'SCHOLARSHIP_APPLY',
    entityType: 'scholarship_application',
    entityId: data.id,
    afterData: { scholarship_id: parsed.data.scholarship_id },
  });

  return NextResponse.json({ application: data }, { status: 201 });
}
