import React from 'react';
import { AdminCrudPanel } from '@/components/admin/AdminCrudPanel';
import { requirePermission } from '@/lib/auth/rbac';
import { createServerSupabaseClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export default async function AdminNewsPage() {
  await requirePermission('content:manage');
  const supabase = createServerSupabaseClient();
  const { data } = supabase
    ? await supabase
        .from('news')
        .select('*')
        .is('deleted_at', null)
        .order('created_at', { ascending: false })
        .limit(30)
    : { data: [] };

  return (
    <AdminCrudPanel
      entity="news"
      title="News Management"
      subtitle="Create, schedule, publish, and archive multilingual news articles."
      records={(data as Array<Record<string, unknown>>) ?? []}
      statusActions={[
        { status: 'DRAFT', label: 'Draft' },
        { status: 'PUBLISHED', label: 'Publish' },
        { status: 'ARCHIVED', label: 'Archive' },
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
            { value: 'SCHEDULED', label: 'SCHEDULED' },
            { value: 'PUBLISHED', label: 'PUBLISHED' },
            { value: 'ARCHIVED', label: 'ARCHIVED' },
          ],
        },
        { name: 'title_th', label: 'Title (TH) *', type: 'text', required: true },
        { name: 'title_zh', label: 'Title (ZH)', type: 'text' },
        { name: 'title_en', label: 'Title (EN)', type: 'text' },
        { name: 'scheduled_at', label: 'Scheduled Publish Time', type: 'datetime-local' },
        { name: 'excerpt_th', label: 'Excerpt (TH)', type: 'textarea' },
        { name: 'content_th', label: 'Content (TH) *', type: 'textarea', required: true },
        { name: 'content_zh', label: 'Content (ZH)', type: 'textarea' },
        { name: 'content_en', label: 'Content (EN)', type: 'textarea' },
        { name: 'is_featured', label: 'Feature on Homepage', type: 'checkbox' },
      ]}
    />
  );
}
