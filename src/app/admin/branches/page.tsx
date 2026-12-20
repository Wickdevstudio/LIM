import React from 'react';
import { AdminCrudPanel } from '@/components/admin/AdminCrudPanel';
import { requirePermission } from '@/lib/auth/rbac';
import { createServerSupabaseClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export default async function AdminBranchesPage() {
  await requirePermission('branches:manage');
  const supabase = createServerSupabaseClient();
  const { data } = supabase
    ? await supabase
        .from('family_branches')
        .select('*')
        .is('deleted_at', null)
        .order('code', { ascending: true })
    : { data: [] };

  return (
    <AdminCrudPanel
      entity="family_branches"
      title="Family Branches Management"
      subtitle="Manage Bangkok Headquarters and regional/provincial branches across Thailand."
      records={(data as Array<Record<string, unknown>>) ?? []}
      fields={[
        { name: 'slug', label: 'URL Slug *', type: 'text', required: true, placeholder: 'chiang-mai' },
        { name: 'code', label: 'Branch Code *', type: 'text', required: true, placeholder: 'BR-CNX' },
        {
          name: 'region',
          label: 'Region *',
          type: 'select',
          required: true,
          options: [
            { value: 'BANGKOK_HQ', label: 'BANGKOK_HQ' },
            { value: 'CENTRAL', label: 'CENTRAL' },
            { value: 'NORTH', label: 'NORTH' },
            { value: 'NORTHEAST', label: 'NORTHEAST' },
            { value: 'EAST', label: 'EAST' },
            { value: 'SOUTH', label: 'SOUTH' },
            { value: 'OVERSEAS', label: 'OVERSEAS' },
          ],
        },
        { name: 'province', label: 'Province *', type: 'text', required: true },
        { name: 'name_th', label: 'Thai Name *', type: 'text', required: true },
        { name: 'name_zh', label: 'Chinese Name *', type: 'text', required: true },
        { name: 'name_en', label: 'English Name *', type: 'text', required: true },
        { name: 'phone', label: 'Phone', type: 'text' },
        { name: 'address_th', label: 'Address (TH)', type: 'textarea' },
        { name: 'history_th', label: 'Branch History (TH)', type: 'textarea' },
        { name: 'is_headquarters', label: 'Is Headquarters', type: 'checkbox' },
      ]}
    />
  );
}
