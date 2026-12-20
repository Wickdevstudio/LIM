import React from 'react';
import { RolesMatrixClient } from '@/components/admin/RolesMatrixClient';
import { requirePermission } from '@/lib/auth/rbac';
import { createServerSupabaseClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export default async function AdminRolesPage() {
  await requirePermission('roles:manage');
  const supabase = createServerSupabaseClient();

  let roles: Array<{ id: string; code: string; name_en: string }> = [];
  let permissions: Array<{ id: string; code: string; module: string }> = [];
  let mappings: Array<{ role_id: string; permission_id: string }> = [];

  if (supabase) {
    const [rRes, pRes, mRes] = await Promise.all([
      supabase.from('roles').select('id, code, name_en').order('code'),
      supabase.from('permissions').select('id, code, module').order('code'),
      supabase.from('role_permissions').select('role_id, permission_id'),
    ]);
    roles = rRes.data ?? [];
    permissions = pRes.data ?? [];
    mappings = mRes.data ?? [];
  }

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
        roles={roles}
        permissions={permissions}
        mappings={mappings}
      />
    </div>
  );
}
