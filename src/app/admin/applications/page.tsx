import React from 'react';
import Link from 'next/link';
import { ApplicationsReviewClient } from '@/components/admin/ApplicationsReviewClient';
import { Button } from '@/components/ui/button';
import { getScopedBranchIds, requirePermission } from '@/lib/auth/rbac';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { getPaginationRange } from '@/lib/utils';
import type { MembershipApplication } from '@/types/domain';

export const dynamic = 'force-dynamic';

export default async function AdminApplicationsPage({
  searchParams,
}: {
  searchParams?: { status?: string; page?: string };
}) {
  const ctx = await requirePermission('applications:read');
  const supabase = createServerSupabaseClient();
  const scopedBranches = getScopedBranchIds(ctx);
  const statusFilter = searchParams?.status ?? '';
  const page = Number(searchParams?.page ?? '1') || 1;
  const { from, to } = getPaginationRange(page, 20);

  let applications: MembershipApplication[] = [];
  let totalCount = 0;

  if (supabase) {
    let q = supabase
      .from('membership_applications')
      .select('*', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(from, to);

    if (statusFilter) q = q.eq('status', statusFilter);
    if (scopedBranches !== null && scopedBranches.length > 0) {
      q = q.in('branch_id', scopedBranches);
    }

    const { data, count } = await q;
    applications = (data as MembershipApplication[]) ?? [];
    totalCount = count ?? 0;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl font-bold text-heritage-red">
            Membership Applications ({totalCount})
          </h1>
          <p className="text-sm text-heritage-charcoal-muted">
            Review applications, request corrections, or approve and generate Member IDs.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {['', 'SUBMITTED', 'UNDER_REVIEW', 'NEEDS_CORRECTION', 'APPROVED', 'REJECTED'].map(
            (st) => (
              <Button
                key={st || 'ALL'}
                asChild
                size="sm"
                variant={statusFilter === st ? 'default' : 'outline'}
              >
                <Link href={st ? `/admin/applications?status=${st}` : '/admin/applications'}>
                  {st || 'All'}
                </Link>
              </Button>
            )
          )}
        </div>
      </div>

      <ApplicationsReviewClient applications={applications} />
    </div>
  );
}
