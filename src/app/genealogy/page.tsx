import React from 'react';
import { PublicShell } from '@/components/layout/PublicShell';
import { SectionHeader } from '@/components/heritage/SectionHeader';
import { FamilyTreeExplorer } from '@/components/genealogy/FamilyTreeExplorer';
import { getDictionary } from '@/i18n';
import { getServerLocale } from '@/i18n/server';
import { getAuthContext } from '@/lib/auth/rbac';

export const dynamic = 'force-dynamic';

export default async function GenealogyPage() {
  const locale = getServerLocale();
  const t = getDictionary(locale);
  const ctx = await getAuthContext();

  return (
    <PublicShell>
      <div className="container space-y-8 py-12">
        <SectionHeader
          eyebrow="Ancestral Lineage"
          title={t.genealogy.title}
          subtitle={t.genealogy.subtitle}
        />
        <FamilyTreeExplorer isAuthenticated={Boolean(ctx)} />
      </div>
    </PublicShell>
  );
}
