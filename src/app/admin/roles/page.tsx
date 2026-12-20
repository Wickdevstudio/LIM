import React from 'react';
import { RolesMatrixClient } from '@/components/admin/RolesMatrixClient';
import { requirePermission } from '@/lib/auth/rbac';
import { createServerSupabaseClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export default async function AdminRolesPage() {
  await requirePermission('roles:manage');
  const supabase = createServerSupabaseClient();

  const [{ data: roles }, { data: permissions }, { data: mappings }] = supabase
    ? await Promise.all([
        supabase.from('roles').select('id, code, name_en').order('code'),
        supabase.from('permissions').select('id, code, module').order('code'),
        supabase.from('role_permissions').select('role_id, permission_id'),
      ])
    : [{ data: [] }, { data: [] }, { data: [] }];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-bold text-heritage-red">
          Roles & Permissions (RBAC)
        </h1>
        <p className="text-sm text-heritage-charcoal-muted">
          Granular server-enforced permissions mapped to PostgreSQL Row Level Security policies.
        </p>
      </div>
      <RolesMatrixClient
        roles={roles ?? []}
        permissions={permissions ?? []}
        mappings={mappings ?? []}
      />
    </div>
  );
}
