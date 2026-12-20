import React from 'react';
import { GenealogyAdminClient } from '@/components/admin/GenealogyAdminClient';
import { requirePermission } from '@/lib/auth/rbac';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import type { AncestorNode, FamilyBranch } from '@/types/domain';

export const dynamic = 'force-dynamic';

export default async function AdminGenealogyPage() {
  await requirePermission('genealogy:read');
  const supabase = createServerSupabaseClient();

  let ancestors: AncestorNode[] = [];
  let branches: FamilyBranch[] = [];
  let changeRequests: Array<{
    id: string;
    request_type: string;
    reason: string;
    source_reference: string | null;
    status: string;
    created_at: string;
  }> = [];

  if (supabase) {
    const [{ data: anc }, { data: br }, { data: reqs }] = await Promise.all([
      supabase
        .from('ancestors')
        .select('*')
        .is('deleted_at', null)
        .order('created_at', { ascending: false })
        .limit(100),
      supabase
        .from('family_branches')
        .select('*')
        .is('deleted_at', null)
        .order('code', { ascending: true }),
      supabase
        .from('genealogy_change_requests')
        .select('id, request_type, reason, source_reference, status, created_at')
        .order('created_at', { ascending: false })
        .limit(50),
    ]);

    ancestors = (anc as AncestorNode[]) ?? [];
    branches = (br as FamilyBranch[]) ?? [];
    changeRequests = reqs ?? [];
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-bold text-heritage-red">
          Genealogy Management
        </h1>
        <p className="text-sm text-heritage-charcoal-muted">
          Manage ancestor records, family relationships, source verification, and correction workflows.
        </p>
      </div>
      <GenealogyAdminClient
        ancestors={ancestors}
        branches={branches}
        changeRequests={changeRequests}
      />
    </div>
  );
}
