import React from 'react';
import Link from 'next/link';
import { Search } from 'lucide-react';
import { MembersManagerClient } from '@/components/admin/MembersManagerClient';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { getScopedBranchIds, requirePermission } from '@/lib/auth/rbac';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { getPaginationRange } from '@/lib/utils';
import type { MemberRecord } from '@/types/domain';

export const dynamic = 'force-dynamic';

export default async function AdminMembersPage({
  searchParams,
}: {
  searchParams?: { q?: string; status?: string; page?: string };
}) {
  const ctx = await requirePermission('members:read');
  const supabase = createServerSupabaseClient();
  const scopedBranches = getScopedBranchIds(ctx);
  const queryText = searchParams?.q?.trim() ?? '';
  const statusFilter = searchParams?.status ?? '';
  const page = Number(searchParams?.page ?? '1') || 1;
  const pageSize = 25;
  const { from, to } = getPaginationRange(page, pageSize);

  let members: MemberRecord[] = [];
  let totalCount = 0;

  if (supabase) {
    let q = supabase
      .from('members')
      .select('*', { count: 'exact' })
      .is('deleted_at', null)
      .order('created_at', { ascending: false })
      .range(from, to);

    if (scopedBranches !== null && scopedBranches.length > 0) {
      q = q.in('branch_id', scopedBranches);
    }
    if (statusFilter) {
      q = q.eq('status', statusFilter);
    }
    if (queryText) {
      q = q.or(
        `member_code.ilike.%${queryText}%,thai_first_name.ilike.%${queryText}%,thai_last_name.ilike.%${queryText}%,chinese_name.ilike.%${queryText}%`
      );
    }

    const { data, count } = await q;
    members = (data as MemberRecord[]) ?? [];
    totalCount = count ?? 0;
  }

  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-bold text-heritage-red">
          Member Directory ({totalCount})
        </h1>
        <p className="text-sm text-heritage-charcoal-muted">
          Server-side paginated directory designed for tens of thousands of members.
        </p>
      </div>

      <form className="flex flex-wrap gap-3" method="get">
        <div className="relative min-w-[240px] flex-1">
          <Search className="absolute left-3 top-3 h-4 w-4 text-heritage-charcoal-muted" />
          <Input
            name="q"
            defaultValue={queryText}
            placeholder="Search Member ID, Thai or Chinese name..."
            className="pl-9"
          />
        </div>
        <select
          name="status"
          defaultValue={statusFilter}
          className="h-10 rounded-md border border-heritage-gold/45 bg-white px-3 text-sm"
        >
          <option value="">All Statuses</option>
          <option value="ACTIVE">ACTIVE</option>
          <option value="PENDING">PENDING</option>
          <option value="SUSPENDED">SUSPENDED</option>
          <option value="INACTIVE">INACTIVE</option>
        </select>
        <Button type="submit">Filter</Button>
      </form>

      <MembersManagerClient members={members} />

      {totalPages > 1 && (
        <div className="flex items-center justify-between text-xs">
          <span>
            Page {page} of {totalPages}
          </span>
          <div className="flex gap-2">
            <Button asChild size="sm" variant="outline" disabled={page <= 1}>
              <Link href={`/admin/members?page=${Math.max(1, page - 1)}`}>Previous</Link>
            </Button>
            <Button asChild size="sm" variant="outline" disabled={page >= totalPages}>
              <Link href={`/admin/members?page=${Math.min(totalPages, page + 1)}`}>Next</Link>
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
