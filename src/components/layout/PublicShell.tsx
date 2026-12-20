import React from 'react';
import { getAuthContext } from '@/lib/auth/rbac';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { getServerLocale } from '@/i18n/server';
import { getDictionary } from '@/i18n';
import { SiteHeader } from './SiteHeader';
import { SiteFooter } from './SiteFooter';

export async function PublicShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const ctx = await getAuthContext();
  const isAuthenticated = Boolean(ctx);
  const isStaff = Boolean(
    ctx?.roles.some((r) => r.roleCode !== 'MEMBER')
  );
  const configured = isSupabaseConfigured();
  const locale = getServerLocale();
  const t = getDictionary(locale);

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader isAuthenticated={isAuthenticated} isStaff={isStaff} />
      {!configured && (
        <div className="no-print border-b border-amber-300 bg-amber-50 px-4 py-2 text-center text-xs font-medium text-amber-900">
          {t.errors.notConfigured}
        </div>
      )}
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </div>
  );
}
