import React from 'react';
import { AdminCrudPanel } from '@/components/admin/AdminCrudPanel';
import { requirePermission } from '@/lib/auth/rbac';
import { createServerSupabaseClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export default async function AdminArchivePage() {
  await requirePermission('archive:read');
  const supabase = createServerSupabaseClient();
  const { data } = supabase
    ? await supabase
        .from('archive_documents')
        .select('*')
        .is('deleted_at', null)
        .order('created_at', { ascending: false })
        .limit(40)
    : { data: [] };

  return (
    <AdminCrudPanel
      entity="archive_documents"
      title="Historical Digital Archive"
      subtitle="Manage photographs, historical documents, books, meeting records, and access tiers."
      records={(data as Array<Record<string, unknown>>) ?? []}
      statusActions={[
        { status: 'PUBLISHED', label: 'Publish' },
        { status: 'ARCHIVED', label: 'Archive' },
      ]}
      fields={[
        {
          name: 'item_type',
          label: 'Item Format *',
          type: 'select',
          required: true,
          defaultValue: 'PHOTOGRAPH',
          options: [
            { value: 'PHOTOGRAPH', label: 'PHOTOGRAPH' },
            { value: 'DOCUMENT', label: 'DOCUMENT' },
            { value: 'BOOK', label: 'BOOK' },
            { value: 'PUBLICATION', label: 'PUBLICATION' },
            { value: 'MEETING_RECORD', label: 'MEETING_RECORD' },
            { value: 'VIDEO', label: 'VIDEO' },
            { value: 'HISTORICAL_EVENT', label: 'HISTORICAL_EVENT' },
          ],
        },
        {
          name: 'access_level',
          label: 'Access Level *',
          type: 'select',
          required: true,
          defaultValue: 'PUBLIC',
          options: [
            { value: 'PUBLIC', label: 'PUBLIC' },
            { value: 'MEMBER', label: 'MEMBER' },
            { value: 'OFFICER', label: 'OFFICER' },
            { value: 'ADMIN', label: 'ADMIN' },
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
        { name: 'event_year', label: 'Historical Year (CE)', type: 'number' },
        { name: 'title_th', label: 'Title (TH) *', type: 'text', required: true },
        { name: 'title_zh', label: 'Title (ZH)', type: 'text' },
        { name: 'title_en', label: 'Title (EN)', type: 'text' },
        { name: 'source_credit', label: 'Source / Attribution', type: 'text' },
        { name: 'description_th', label: 'Description (TH)', type: 'textarea' },
      ]}
    />
  );
}
