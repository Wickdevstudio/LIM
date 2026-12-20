import React from 'react';
import { GraduationCap } from 'lucide-react';
import { PublicShell } from '@/components/layout/PublicShell';
import { SectionHeader } from '@/components/heritage/SectionHeader';
import { ScholarshipApplyForm } from '@/components/scholarships/ScholarshipApplyForm';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { formatDisplayDate, getDictionary, pickLocalized } from '@/i18n';
import { getServerLocale } from '@/i18n/server';
import { getAuthContext } from '@/lib/auth/rbac';
import { getOpenScholarships } from '@/lib/services/public-data';

export const dynamic = 'force-dynamic';

export default async function ScholarshipsPage() {
  const locale = getServerLocale();
  const t = getDictionary(locale);
  const ctx = await getAuthContext();
  const programs = await getOpenScholarships(20);
  const isActiveMember = ctx?.member?.status === 'ACTIVE';

  return (
    <PublicShell>
      <div className="container max-w-5xl space-y-10 py-12">
        <SectionHeader eyebrow="Education Fund" title={t.nav.scholarships} />

        <div className="space-y-6">
          {programs.map((sch) => (
            <Card key={sch.id} className="heritage-frame">
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge variant="gold">
                    <GraduationCap className="mr-1 h-3.5 w-3.5" />
                    {sch.academic_year}
                  </Badge>
                  <Badge variant={sch.status === 'OPEN' ? 'success' : 'outline'}>
                    {sch.status}
                  </Badge>
                </div>
                <CardTitle className="pt-2 text-2xl text-heritage-red">
                  {pickLocalized(sch as unknown as Record<string, unknown>, 'title', locale)}
                </CardTitle>
                <CardDescription>
                  {formatDisplayDate(sch.application_start, locale)} —{' '}
                  {formatDisplayDate(sch.application_end, locale)}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-5 text-sm leading-relaxed text-heritage-charcoal">
                <p>
                  {pickLocalized(
                    sch as unknown as Record<string, unknown>,
                    'description',
                    locale
                  )}
                </p>
                <div className="grid gap-4 md:grid-cols-3">
                  <div className="rounded-lg bg-heritage-ivory/60 p-4">
                    <p className="font-semibold text-heritage-red">Eligibility</p>
                    <p className="mt-1 whitespace-pre-line text-xs">
                      {pickLocalized(
                        sch as unknown as Record<string, unknown>,
                        'eligibility',
                        locale
                      )}
                    </p>
                  </div>
                  <div className="rounded-lg bg-heritage-ivory/60 p-4">
                    <p className="font-semibold text-heritage-red">Required Documents</p>
                    <p className="mt-1 whitespace-pre-line text-xs">
                      {pickLocalized(
                        sch as unknown as Record<string, unknown>,
                        'required_documents',
                        locale
                      )}
                    </p>
                  </div>
                  <div className="rounded-lg bg-heritage-ivory/60 p-4">
                    <p className="font-semibold text-heritage-red">Instructions</p>
                    <p className="mt-1 whitespace-pre-line text-xs">
                      {pickLocalized(
                        sch as unknown as Record<string, unknown>,
                        'instructions',
                        locale
                      )}
                    </p>
                  </div>
                </div>

                {sch.status === 'OPEN' && (
                  <ScholarshipApplyForm
                    scholarshipId={sch.id}
                    isActiveMember={Boolean(isActiveMember)}
                  />
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </PublicShell>
  );
}
