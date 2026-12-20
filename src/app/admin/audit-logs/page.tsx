import React from 'react';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { requirePermission } from '@/lib/auth/rbac';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { getPaginationRange } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function AdminAuditLogsPage({
  searchParams,
}: {
  searchParams?: { page?: string };
}) {
  await requirePermission('audit:read');
  const supabase = createServerSupabaseClient();
  const page = Number(searchParams?.page ?? '1') || 1;
  const pageSize = 30;
  const { from, to } = getPaginationRange(page, pageSize);

  const { data: logs, count } = supabase
    ? await supabase
        .from('audit_logs')
        .select('id, actor_id, action, entity_type, entity_id, ip_address, created_at', {
          count: 'exact',
        })
        .order('created_at', { ascending: false })
        .range(from, to)
    : { data: [], count: 0 };

  const totalPages = Math.max(1, Math.ceil((count ?? 0) / pageSize));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-bold text-heritage-red">
          Audit Logs ({count ?? 0})
        </h1>
        <p className="text-sm text-heritage-charcoal-muted">
          Immutable security and governance audit trail across sensitive operations.
        </p>
      </div>

      <Card>
        <CardContent className="overflow-x-auto p-0">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-heritage-gold/30 bg-heritage-ivory/70 uppercase">
              <tr>
                <th className="px-4 py-3">Timestamp</th>
                <th className="px-4 py-3">Action</th>
                <th className="px-4 py-3">Entity</th>
                <th className="px-4 py-3">Actor ID</th>
                <th className="px-4 py-3">IP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-heritage-gold/20">
              {(logs ?? []).map((log) => (
                <tr key={log.id}>
                  <td className="px-4 py-2.5 whitespace-nowrap">
                    {new Date(log.created_at).toLocaleString()}
                  </td>
                  <td className="px-4 py-2.5">
                    <Badge variant="gold">{log.action}</Badge>
                  </td>
                  <td className="px-4 py-2.5">
                    {log.entity_type} {log.entity_id ? `(${log.entity_id.slice(0, 8)})` : ''}
                  </td>
                  <td className="px-4 py-2.5 font-mono">
                    {log.actor_id ? log.actor_id.slice(0, 8) : 'system'}
                  </td>
                  <td className="px-4 py-2.5">{log.ip_address ?? '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {totalPages > 1 && (
        <div className="flex justify-end gap-2">
          <Button asChild size="sm" variant="outline" disabled={page <= 1}>
            <Link href={`/admin/audit-logs?page=${Math.max(1, page - 1)}`}>Previous</Link>
          </Button>
          <Button asChild size="sm" variant="outline" disabled={page >= totalPages}>
            <Link href={`/admin/audit-logs?page=${Math.min(totalPages, page + 1)}`}>Next</Link>
          </Button>
        </div>
      )}
    </div>
  );
}
