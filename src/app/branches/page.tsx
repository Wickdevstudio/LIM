import React from 'react';
import Link from 'next/link';
import { Building2, MapPin, Phone } from 'lucide-react';
import { PublicShell } from '@/components/layout/PublicShell';
import { SectionHeader } from '@/components/heritage/SectionHeader';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { getDictionary, pickLocalized } from '@/i18n';
import { getServerLocale } from '@/i18n/server';
import { getBranches } from '@/lib/services/public-data';

export const dynamic = 'force-dynamic';

export default async function BranchesPage() {
  const locale = getServerLocale();
  const t = getDictionary(locale);
  const branches = await getBranches(100);

  return (
    <PublicShell>
      <div className="container space-y-10 py-12">
        <SectionHeader
          eyebrow="Regional Directory"
          title={t.nav.branches}
          subtitle={t.home.branchesTitle}
        />

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {branches.map((branch) => (
            <Card key={branch.id} className="flex flex-col justify-between">
              <CardHeader>
                <div className="flex items-center justify-between gap-2">
                  <Badge variant={branch.is_headquarters ? 'default' : 'gold'}>
                    <Building2 className="mr-1 h-3 w-3" />
                    {branch.is_headquarters ? t.common.hqBadge : branch.region}
                  </Badge>
                  <span className="text-xs font-medium text-heritage-charcoal-muted">
                    {branch.province}
                  </span>
                </div>
                <CardTitle className="pt-2 text-lg text-heritage-red">
                  {pickLocalized(branch as unknown as Record<string, unknown>, 'name', locale)}
                </CardTitle>
                <CardDescription className="flex items-start gap-1.5 pt-1 text-xs">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-heritage-gold-dark" />
                  <span>
                    {pickLocalized(
                      branch as unknown as Record<string, unknown>,
                      'address',
                      locale
                    ) || '-'}
                  </span>
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {branch.phone && (
                  <p className="flex items-center gap-2 text-xs text-heritage-charcoal">
                    <Phone className="h-3.5 w-3.5 text-heritage-red" />
                    {branch.phone}
                  </p>
                )}
                <Button asChild variant="outline" size="sm" className="w-full">
                  <Link href={`/branches/${branch.slug}`}>{t.common.readMore}</Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </PublicShell>
  );
}
