import React from 'react';
import { AdminCrudPanel } from '@/components/admin/AdminCrudPanel';
import { requirePermission } from '@/lib/auth/rbac';
import { createServerSupabaseClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export default async function AdminTranslationsPage() {
  await requirePermission('settings:manage');
  const supabase = createServerSupabaseClient();
  const { data } = supabase
    ? await supabase
        .from('site_translations')
        .select('*')
        .order('translation_key')
        .limit(100)
    : { data: [] };

  return (
    <AdminCrudPanel
      entity="site_translations"
      title="Multilingual Content Management"
      subtitle="Manage database-backed UI and content translation overrides for Thai (th), Chinese (zh), and English (en)."
      records={(data as Array<Record<string, unknown>>) ?? []}
      fields={[
        {
          name: 'translation_key',
          label: 'Translation Key *',
          type: 'text',
          required: true,
          placeholder: 'home.special_banner',
        },
        {
          name: 'namespace',
          label: 'Namespace *',
          type: 'text',
          required: true,
          defaultValue: 'common',
        },
        { name: 'text_th', label: 'Thai (th) *', type: 'textarea', required: true },
        { name: 'text_zh', label: 'Chinese (zh)', type: 'textarea' },
        { name: 'text_en', label: 'English (en)', type: 'textarea' },
      ]}
    />
  );
}
