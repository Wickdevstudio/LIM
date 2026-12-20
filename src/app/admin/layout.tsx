import React from 'react';
import Link from 'next/link';
import { ShieldAlert } from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getAuthContext, hasPermission } from '@/lib/auth/rbac';
import { isSupabaseConfigured } from '@/lib/supabase/config';

export const dynamic = 'force-dynamic';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!isSupabaseConfigured()) {
    return (
      <div className="heritage-lattice-bg flex min-h-screen items-center justify-center p-6">
        <Card className="heritage-frame max-w-lg">
          <CardHeader>
            <div className="flex items-center gap-2 text-heritage-red">
              <ShieldAlert className="h-5 w-5" />
              <CardTitle>Supabase Configuration Required</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4 text-sm text-heritage-charcoal">
            <p>
              The Administration Console enforces server-side Supabase Authentication,
              RBAC permissions, and PostgreSQL Row Level Security. Configure{' '}
              <code>NEXT_PUBLIC_SUPABASE_URL</code>,{' '}
              <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code>, and{' '}
              <code>SUPABASE_SERVICE_ROLE_KEY</code> in your environment to enable{' '}
              <code>/admin</code>.
            </p>
            <Button asChild variant="outline">
              <Link href="/">Return to Public Homepage</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const ctx = await getAuthContext();
  if (!ctx || !hasPermission(ctx, 'dashboard:view')) {
    return (
      <div className="heritage-lattice-bg flex min-h-screen items-center justify-center p-6">
        <Card className="heritage-frame max-w-md text-center">
          <CardHeader>
            <CardTitle className="text-heritage-red">403 — Access Restricted</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm text-heritage-charcoal-muted">
            <p>
              You do not have officer or administrator permissions to access the
              association administration console.
            </p>
            <div className="flex justify-center gap-2">
              <Button asChild variant="outline">
                <Link href="/member/dashboard">Member Portal</Link>
              </Button>
              <Button asChild>
                <Link href="/">Public Home</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <AdminShell
      roles={ctx.roles.map((r) => r.roleCode)}
      permissions={ctx.permissions}
      displayName={ctx.displayName || ctx.email || 'Administrator'}
    >
      {children}
    </AdminShell>
  );
}
