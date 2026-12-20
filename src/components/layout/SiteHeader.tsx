'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, ShieldCheck, UserCheck, X } from 'lucide-react';
import { AssociationLogo } from '@/components/heritage/AssociationLogo';
import { LanguageSwitcher } from '@/components/layout/LanguageSwitcher';
import { useLocale } from '@/components/providers/LocaleProvider';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export function SiteHeader({
  isAuthenticated = false,
  isStaff = false,
}: {
  isAuthenticated?: boolean;
  isStaff?: boolean;
}) {
  const { t } = useLocale();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { href: '/', label: t.nav.home },
    { href: '/about', label: t.nav.about },
    { href: '/committee', label: t.nav.committee },
    { href: '/branches', label: t.nav.branches },
    { href: '/genealogy', label: t.nav.genealogy },
    { href: '/news', label: t.nav.news },
    { href: '/events', label: t.nav.events },
    { href: '/scholarships', label: t.nav.scholarships },
    { href: '/archive', label: t.nav.archive },
    { href: '/contact', label: t.nav.contact },
  ];

  return (
    <header className="no-print sticky top-0 z-40 border-b border-heritage-gold/35 bg-white/95 backdrop-blur">
      {/* Top Heritage Accent Bar */}
      <div className="bg-heritage-red text-heritage-ivory">
        <div className="container flex flex-wrap items-center justify-between gap-2 py-1.5 text-xs">
          <div className="flex items-center gap-3">
            <span className="font-medium text-heritage-gold-light">
              {t.meta.chineseName}
            </span>
            <span className="hidden opacity-70 sm:inline">|</span>
            <span className="hidden opacity-90 sm:inline">{t.common.established}</span>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/announcements" className="hover:text-heritage-gold-light">
              {t.nav.announcements}
            </Link>
            <span className="opacity-50">•</span>
            <Link href="/privacy" className="hover:text-heritage-gold-light">
              PDPA
            </Link>
          </div>
        </div>
      </div>

      {/* Main Navigation */}
      <div className="container flex h-16 items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-3">
          <AssociationLogo size={42} />
          <div className="leading-tight">
            <p className="font-serif text-sm font-bold text-heritage-red sm:text-base">
              {t.meta.siteName}
            </p>
            <p className="text-[11px] tracking-wide text-heritage-charcoal-muted">
              {t.meta.chineseName} • The Lim Family Association
            </p>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 xl:flex" aria-label="Main Navigation">
          {navItems.map((item) => {
            const active =
              item.href === '/'
                ? pathname === '/'
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors',
                  active
                    ? 'bg-heritage-ivory text-heritage-red'
                    : 'text-heritage-charcoal hover:bg-heritage-ivory/70 hover:text-heritage-red'
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <LanguageSwitcher className="hidden sm:inline-flex" />

          {isAuthenticated ? (
            <div className="hidden items-center gap-2 md:flex">
              <Button asChild size="sm" variant="outline">
                <Link href="/member/dashboard">
                  <UserCheck className="h-3.5 w-3.5" />
                  {t.nav.memberPortal}
                </Link>
              </Button>
              {isStaff && (
                <Button asChild size="sm" variant="default">
                  <Link href="/admin">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    {t.nav.adminPortal}
                  </Link>
                </Button>
              )}
            </div>
          ) : (
            <div className="hidden items-center gap-2 md:flex">
              <Button asChild size="sm" variant="outline">
                <Link href="/member/login">{t.nav.login}</Link>
              </Button>
              <Button asChild size="sm" variant="default">
                <Link href="/member/register">{t.nav.register}</Link>
              </Button>
            </div>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-heritage-gold/40 text-heritage-charcoal xl:hidden"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile / Tablet Drawer */}
      {mobileOpen && (
        <div className="border-t border-heritage-gold/30 bg-white px-4 py-4 xl:hidden">
          <div className="mb-3 flex items-center justify-between">
            <LanguageSwitcher />
          </div>
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-md px-3 py-2 text-sm font-medium text-heritage-charcoal hover:bg-heritage-ivory hover:text-heritage-red"
              >
                {item.label}
              </Link>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap gap-2 border-t border-heritage-gold/20 pt-3">
            {isAuthenticated ? (
              <>
                <Button asChild size="sm" variant="outline" className="flex-1">
                  <Link href="/member/dashboard" onClick={() => setMobileOpen(false)}>
                    {t.nav.memberPortal}
                  </Link>
                </Button>
                {isStaff && (
                  <Button asChild size="sm" variant="default" className="flex-1">
                    <Link href="/admin" onClick={() => setMobileOpen(false)}>
                      {t.nav.adminPortal}
                    </Link>
                  </Button>
                )}
              </>
            ) : (
              <>
                <Button asChild size="sm" variant="outline" className="flex-1">
                  <Link href="/member/login" onClick={() => setMobileOpen(false)}>
                    {t.nav.login}
                  </Link>
                </Button>
                <Button asChild size="sm" variant="default" className="flex-1">
                  <Link href="/member/register" onClick={() => setMobileOpen(false)}>
                    {t.nav.register}
                  </Link>
                </Button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
