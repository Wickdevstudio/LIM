'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export function RolesMatrixClient({
  roles,
  permissions,
  mappings,
}: {
  roles: Array<{ id: string; code: string; name_en: string }>;
  permissions: Array<{ id: string; code: string; module: string }>;
  mappings: Array<{ role_id: string; permission_id: string }>;
}) {
  const router = useRouter();
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const activeSet = new Set(mappings.map((m) => `${m.role_id}:${m.permission_id}`));

  async function toggle(roleId: string, permId: string, enabled: boolean) {
    const key = `${roleId}:${permId}`;
    setBusyKey(key);
    await fetch('/api/admin/rbac', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'toggle_permission',
        role_id: roleId,
        permission_id: permId,
        enabled,
      }),
    });
    setBusyKey(null);
    router.refresh();
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base text-heritage-red">
          Configurable Permission Matrix
        </CardTitle>
      </CardHeader>
      <CardContent className="overflow-x-auto p-0">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-heritage-gold/30 bg-heritage-ivory/70">
            <tr>
              <th className="px-4 py-3 font-semibold">Permission</th>
              {roles.map((r) => (
                <th key={r.id} className="px-3 py-3 text-center font-semibold">
                  {r.code}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-heritage-gold/20">
            {permissions.map((p) => (
              <tr key={p.id}>
                <td className="px-4 py-2.5 font-mono font-medium text-heritage-charcoal">
                  {p.code}
                </td>
                {roles.map((r) => {
                  const isSuper = r.code === 'SUPER_ADMIN';
                  const checked = isSuper || activeSet.has(`${r.id}:${p.id}`);
                  const key = `${r.id}:${p.id}`;
                  return (
                    <td key={r.id} className="px-3 py-2.5 text-center">
                      <input
                        type="checkbox"
                        disabled={isSuper || busyKey === key}
                        checked={checked}
                        onChange={(e) => toggle(r.id, p.id, e.target.checked)}
                        aria-label={`${r.code} ${p.code}`}
                      />
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </CardContent>
    </Card>
  );
}
