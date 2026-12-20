import React from 'react';
import { AdminCrudPanel } from '@/components/admin/AdminCrudPanel';
import { requirePermission } from '@/lib/auth/rbac';
import { createServerSupabaseClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export default async function AdminCommitteePage() {
  await requirePermission('committee:manage');
  const supabase = createServerSupabaseClient();

  let terms: Array<{ id: string; title_th: string; term_number: number }> = [];
  let positions: Array<{ id: string; title_th: string }> = [];
  let members: Array<Record<string, unknown>> = [];

  if (supabase) {
    const [tRes, pRes, mRes] = await Promise.all([
      supabase
        .from('committee_terms')
        .select('id, title_th, term_number')
        .order('term_number', { ascending: false }),
      supabase
        .from('committee_positions')
        .select('id, title_th')
        .order('sort_order', { ascending: true }),
      supabase
        .from('committee_members')
        .select('*')
        .order('sort_order', { ascending: true })
        .limit(50),
    ]);
    terms = tRes.data ?? [];
    positions = pRes.data ?? [];
    members = (mRes.data as Array<Record<string, unknown>>) ?? [];
  }

  return (
    <AdminCrudPanel
      entity="committee_members"
      title="Committee Management"
      subtitle="Maintain official committee rosters across terms without fabricated placeholder names."
      records={members}
      fields={[
        {
          name: 'term_id',
          label: 'Committee Term *',
          type: 'select',
          required: true,
          options: terms.map((t) => ({
            value: t.id,
            label: `Term ${t.term_number}: ${t.title_th}`,
          })),
        },
        {
          name: 'position_id',
          label: 'Position *',
          type: 'select',
          required: true,
          options: positions.map((p) => ({ value: p.id, label: p.title_th })),
        },
        { name: 'full_name_th', label: 'Full Name (TH) *', type: 'text', required: true },
        { name: 'full_name_zh', label: 'Chinese Name (ZH)', type: 'text' },
        { name: 'full_name_en', label: 'English Name (EN)', type: 'text' },
        { name: 'sort_order', label: 'Display Order', type: 'number', defaultValue: '100' },
        { name: 'bio_th', label: 'Biography (TH)', type: 'textarea' },
      ]}
    />
  );
}
