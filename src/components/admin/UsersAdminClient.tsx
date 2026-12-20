'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ShieldPlus } from 'lucide-react';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { FamilyBranch } from '@/types/domain';

export function UsersAdminClient({
  users,
  roles,
  branches,
}: {
  users: Array<{
    id: string;
    email: string | null;
    display_name: string | null;
    is_active: boolean;
    user_roles: Array<{
      branch_id: string | null;
      roles: { code: string } | null;
    }>;
  }>;
  roles: Array<{ id: string; code: string; name_en: string }>;
  branches: FamilyBranch[];
}) {
  const router = useRouter();
  const [selectedUser, setSelectedUser] = useState(users[0]?.id ?? '');
  const [selectedRole, setSelectedRole] = useState(roles[0]?.id ?? '');
  const [selectedBranch, setSelectedBranch] = useState('');
  const [msg, setMsg] = useState<string | null>(null);

  async function assignRole(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    const res = await fetch('/api/admin/rbac', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'assign_role',
        user_id: selectedUser,
        role_id: selectedRole,
        branch_id: selectedBranch || null,
      }),
    });
    const json = await res.json();
    setMsg(res.ok ? 'Role assigned.' : json.error || 'Failed');
    if (res.ok) router.refresh();
  }

  return (
    <div className="space-y-6">
      {msg && <Alert variant="info">{msg}</Alert>}

      <Card>
        <CardHeader>
          <CardTitle className="text-base text-heritage-red">
            Assign Role & Optional Branch Scope
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={assignRole} className="grid gap-3 sm:grid-cols-4">
            <select
              value={selectedUser}
              onChange={(e) => setSelectedUser(e.target.value)}
              className="h-10 rounded-md border border-heritage-gold/45 bg-white px-3 text-sm"
            >
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.display_name || u.email || u.id}
                </option>
              ))}
            </select>
            <select
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
              className="h-10 rounded-md border border-heritage-gold/45 bg-white px-3 text-sm"
            >
              {roles.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.code} ({r.name_en})
                </option>
              ))}
            </select>
            <select
              value={selectedBranch}
              onChange={(e) => setSelectedBranch(e.target.value)}
              className="h-10 rounded-md border border-heritage-gold/45 bg-white px-3 text-sm"
            >
              <option value="">Global (All Branches)</option>
              {branches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.code} — {b.name_th}
                </option>
              ))}
            </select>
            <Button type="submit">
              <ShieldPlus className="h-4 w-4" />
              Assign Role
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base text-heritage-red">
            User Accounts ({users.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="divide-y divide-heritage-gold/20 p-0 text-sm">
          {users.map((u) => (
            <div
              key={u.id}
              className="flex flex-wrap items-center justify-between gap-2 px-6 py-3"
            >
              <div>
                <p className="font-medium">{u.display_name || 'Unnamed Profile'}</p>
                <p className="text-xs text-heritage-charcoal-muted">{u.email}</p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {u.user_roles.map((ur, idx) => (
                  <Badge key={idx} variant="gold">
                    {ur.roles?.code}
                    {ur.branch_id ? ' (Branch)' : ''}
                  </Badge>
                ))}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
