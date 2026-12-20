import React from 'react';
import { SettingsAdminClient } from '@/components/admin/SettingsAdminClient';
import { requirePermission } from '@/lib/auth/rbac';
import { createServerSupabaseClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export default async function AdminSettingsPage() {
  await requirePermission('settings:manage');
  const supabase = createServerSupabaseClient();
  const { data } = supabase
    ? await supabase
        .from('site_settings')
        .select('key, value_th, value_zh, value_en')
        .order('key')
    : { data: [] };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-bold text-heritage-red">
          Website Settings & Editable Association Pages
        </h1>
        <p className="text-sm text-heritage-charcoal-muted">
          Edit President&apos;s Message, History, Vision, Mission, and Headquarters contact info across Thai, Chinese, and English.
        </p>
      </div>
      <SettingsAdminClient rows={data ?? []} />
    </div>
  );
}
