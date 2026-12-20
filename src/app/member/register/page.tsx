import React from 'react';
import { PublicShell } from '@/components/layout/PublicShell';
import { SectionHeader } from '@/components/heritage/SectionHeader';
import { MemberRegisterForm } from '@/components/member/MemberRegisterForm';
import { getDictionary } from '@/i18n';
import { getServerLocale } from '@/i18n/server';
import { getAuthContext } from '@/lib/auth/rbac';
import { getBranches } from '@/lib/services/public-data';
import { createServerSupabaseClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export default async function MemberRegisterPage() {
  const locale = getServerLocale();
  const t = getDictionary(locale);
  const ctx = await getAuthContext();
  const branches = await getBranches(50);

  let generations: Array<{ id: string; generation_number: number; title_th: string }> = [];
  const supabase = createServerSupabaseClient();
  if (supabase) {
    const { data } = await supabase
      .from('family_generations')
      .select('id, generation_number, title_th')
      .order('generation_number', { ascending: true });
    generations = data ?? [];
  }

  return (
    <PublicShell>
      <div className="container max-w-4xl space-y-8 py-12">
        <SectionHeader
          eyebrow={t.membership.workflowTitle}
          title={t.auth.registerTitle}
          subtitle={t.auth.registerSubtitle}
        />
        <MemberRegisterForm
          branches={branches}
          generations={generations}
          existingEmail={ctx?.email ?? null}
          isAuthenticated={Boolean(ctx)}
        />
      </div>
    </PublicShell>
  );
}
