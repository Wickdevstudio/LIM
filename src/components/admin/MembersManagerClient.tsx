'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { type ColumnDef } from '@tanstack/react-table';
import { DataTable } from '@/components/admin/DataTable';
import { Badge } from '@/components/ui/badge';
import type { MemberRecord } from '@/types/domain';

export function MembersManagerClient({ members }: { members: MemberRecord[] }) {
  const router = useRouter();
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  async function updateStatus(id: string, status: MemberRecord['status']) {
    setUpdatingId(id);
    await fetch('/api/admin/members', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    });
    setUpdatingId(null);
    router.refresh();
  }

  const columns: ColumnDef<MemberRecord, unknown>[] = [
    {
      accessorKey: 'member_code',
      header: 'Member ID',
      cell: ({ row }) => (
        <span className="font-mono font-semibold text-heritage-red">
          {row.original.member_code || 'PENDING'}
        </span>
      ),
    },
    {
      id: 'name',
      header: 'Name',
      cell: ({ row }) => (
        <div>
          <p className="font-medium">
            {row.original.thai_first_name} {row.original.thai_last_name}
          </p>
          {row.original.chinese_name && (
            <p className="text-xs text-heritage-charcoal-muted">
              {row.original.chinese_name}
            </p>
          )}
        </div>
      ),
    },
    {
      accessorKey: 'membership_type',
      header: 'Type',
      cell: ({ row }) => <Badge variant="gold">{row.original.membership_type}</Badge>,
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => (
        <select
          disabled={updatingId === row.original.id}
          value={row.original.status}
          onChange={(e) =>
            updateStatus(row.original.id, e.target.value as MemberRecord['status'])
          }
          className="rounded border border-heritage-gold/45 bg-white px-2 py-1 text-xs"
        >
          <option value="PENDING">PENDING</option>
          <option value="ACTIVE">ACTIVE</option>
          <option value="SUSPENDED">SUSPENDED</option>
          <option value="INACTIVE">INACTIVE</option>
          <option value="DECEASED">DECEASED</option>
        </select>
      ),
    },
    {
      accessorKey: 'card_issue_date',
      header: 'Issued',
      cell: ({ row }) => (
        <span className="text-xs text-heritage-charcoal-muted">
          {row.original.card_issue_date || '-'}
        </span>
      ),
    },
  ];

  return <DataTable columns={columns} data={members} />;
}
