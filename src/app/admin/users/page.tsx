import React from 'react';
import { UsersAdminClient } from '@/components/admin/UsersAdminClient';
import { requirePermission } from '@/lib/auth/rbac';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import type { FamilyBranch } from '@/types/domain';

export const dynamic = 'force-dynamic';

export default async function AdminUsersPage() {
  await requirePermission('users:read');
  const supabase = createServerSupabaseClient();

  let users: Parameters<typeof UsersAdminClient>[0]['users'] = [];
  let roles: Array<{ id: string; code: string; name_en: string }> = [];
  let branches: FamilyBranch[] = [];

  if (supabase) {
    const [uRes, rRes, bRes] = await Promise.all([
      supabase
        .from('profiles')
        .select('id, email, display_name, is_active, user_roles(branch_id, roles(code))')
        .order('created_at', { ascending: false })
        .limit(50),
      supabase.from('roles').select('id, code, name_en').order('code'),
      supabase
        .from('family_branches')
        .select('*')
        .is('deleted_at', null)
        .order('code'),
    ]);
    users = (uRes.data as unknown as typeof users) ?? [];
    roles = (rRes.data as typeof roles) ?? [];
    branches = (bRes.data as FamilyBranch[]) ?? [];
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-bold text-heritage-red">
          User Management
        </h1>
        <p className="text-sm text-heritage-charcoal-muted">
          Assign roles and branch-level data scopes to officers and administrators.
        </p>
      </div>
      <UsersAdminClient
        users={users}
        roles={roles}
        branches={branches}
      />
    </div>
  );
}
