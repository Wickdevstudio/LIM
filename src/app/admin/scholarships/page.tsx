import React from 'react';
import { AdminCrudPanel } from '@/components/admin/AdminCrudPanel';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { requirePermission } from '@/lib/auth/rbac';
import { createServerSupabaseClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export default async function AdminScholarshipsPage() {
  await requirePermission('scholarships:manage');
  const supabase = createServerSupabaseClient();

  let programs: Array<Record<string, unknown>> = [];
  let applications: Array<{
    id: string;
    applicant_name: string;
    education_level: string;
    institution: string;
    gpa: number | null;
    status: string;
    scholarships: { title_th: string } | null;
  }> = [];

  if (supabase) {
    const [progRes, appRes] = await Promise.all([
      supabase
        .from('scholarships')
        .select('*')
        .is('deleted_at', null)
        .order('created_at', { ascending: false }),
      supabase
        .from('scholarship_applications')
        .select('id, applicant_name, education_level, institution, gpa, status, scholarships(title_th)')
        .order('created_at', { ascending: false })
        .limit(30),
    ]);
    programs = (progRes.data as Array<Record<string, unknown>>) ?? [];
    applications = (appRes.data as unknown as typeof applications) ?? [];
  }

  return (
    <div className="space-y-8">
      <AdminCrudPanel
        entity="scholarships"
        title="Scholarship Management"
        subtitle="Manage scholarship cycles, eligibility criteria, and member applications."
        records={programs}
        statusActions={[
          { status: 'OPEN', label: 'Open' },
          { status: 'CLOSED', label: 'Close' },
        ]}
        fields={[
          { name: 'slug', label: 'Slug *', type: 'text', required: true },
          { name: 'academic_year', label: 'Academic Year *', type: 'text', required: true, placeholder: '2569 / 2026' },
          {
            name: 'status',
            label: 'Status *',
            type: 'select',
            required: true,
            defaultValue: 'DRAFT',
            options: [
              { value: 'DRAFT', label: 'DRAFT' },
              { value: 'OPEN', label: 'OPEN' },
              { value: 'CLOSED', label: 'CLOSED' },
              { value: 'ARCHIVED', label: 'ARCHIVED' },
            ],
          },
          { name: 'amount_display', label: 'Grant Amount Display', type: 'text' },
          { name: 'title_th', label: 'Program Title (TH) *', type: 'text', required: true },
          { name: 'title_zh', label: 'Program Title (ZH)', type: 'text' },
          { name: 'application_start', label: 'Application Start *', type: 'datetime-local', required: true },
          { name: 'application_end', label: 'Application End *', type: 'datetime-local', required: true },
          { name: 'description_th', label: 'Description (TH) *', type: 'textarea', required: true },
          { name: 'eligibility_th', label: 'Eligibility (TH) *', type: 'textarea', required: true },
          { name: 'required_documents_th', label: 'Required Documents (TH) *', type: 'textarea', required: true },
          { name: 'instructions_th', label: 'Instructions (TH) *', type: 'textarea', required: true },
        ]}
      />

      <Card>
        <CardHeader>
          <CardTitle className="text-base text-heritage-red">
            Submitted Scholarship Applications
          </CardTitle>
        </CardHeader>
        <CardContent className="divide-y divide-heritage-gold/20 p-0 text-sm">
          {(applications ?? []).length === 0 ? (
            <p className="p-6 text-heritage-charcoal-muted">No scholarship applications yet.</p>
          ) : (
            (applications ?? []).map((a) => {
              const sch = a.scholarships as unknown as { title_th: string } | null;
              return (
                <div key={a.id} className="flex items-center justify-between px-6 py-3">
                  <div>
                    <p className="font-medium">{a.applicant_name}</p>
                    <p className="text-xs text-heritage-charcoal-muted">
                      {a.education_level} • {a.institution} • {sch?.title_th}
                    </p>
                  </div>
                  <Badge variant="gold">{a.status}</Badge>
                </div>
              );
            })
          )}
        </CardContent>
      </Card>
    </div>
  );
}
