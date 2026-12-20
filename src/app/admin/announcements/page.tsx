import React from 'react';
import { AdminCrudPanel } from '@/components/admin/AdminCrudPanel';
import { requirePermission } from '@/lib/auth/rbac';
import { createServerSupabaseClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export default async function AdminAnnouncementsPage() {
  await requirePermission('content:manage');
  const supabase = createServerSupabaseClient();
  const { data } = supabase
    ? await supabase
        .from('announcements')
        .select('*')
        .is('deleted_at', null)
        .order('created_at', { ascending: false })
        .limit(30)
    : { data: [] };

  return (
    <AdminCrudPanel
      entity="announcements"
      title="Announcement Management"
      subtitle="Publish priority association notices across Thai, Chinese, and English."
      records={(data as Array<Record<string, unknown>>) ?? []}
      statusActions={[
        { status: 'PUBLISHED', label: 'Publish' },
        { status: 'ARCHIVED', label: 'Archive' },
      ]}
      fields={[
        { name: 'slug', label: 'Slug *', type: 'text', required: true },
        {
          name: 'priority',
          label: 'Priority *',
          type: 'select',
          required: true,
          defaultValue: 'NORMAL',
          options: [
            { value: 'NORMAL', label: 'NORMAL' },
            { value: 'IMPORTANT', label: 'IMPORTANT' },
            { value: 'URGENT', label: 'URGENT' },
          ],
        },
        {
          name: 'status',
          label: 'Status *',
          type: 'select',
          required: true,
          defaultValue: 'DRAFT',
          options: [
            { value: 'DRAFT', label: 'DRAFT' },
            { value: 'PUBLISHED', label: 'PUBLISHED' },
            { value: 'ARCHIVED', label: 'ARCHIVED' },
          ],
        },
        { name: 'expires_at', label: 'Expires At', type: 'datetime-local' },
        { name: 'title_th', label: 'Title (TH) *', type: 'text', required: true },
        { name: 'title_zh', label: 'Title (ZH)', type: 'text' },
        { name: 'title_en', label: 'Title (EN)', type: 'text' },
        { name: 'content_th', label: 'Content (TH) *', type: 'textarea', required: true },
        { name: 'content_zh', label: 'Content (ZH)', type: 'textarea' },
        { name: 'content_en', label: 'Content (EN)', type: 'textarea' },
      ]}
    />
  );
}
