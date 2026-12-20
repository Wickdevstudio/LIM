'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Archive,
  Award,
  Building2,
  Calendar,
  ClipboardCheck,
  FileText,
  GitBranch,
  GraduationCap,
  KeyRound,
  Languages,
  LayoutDashboard,
  Megaphone,
  Menu,
  Newspaper,
  Settings,
  ShieldAlert,
  UserCog,
  Users,
  X,
} from 'lucide-react';
import { AssociationLogo } from '@/components/heritage/AssociationLogo';
import { LanguageSwitcher } from '@/components/layout/LanguageSwitcher';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { PermissionCode, RoleCode } from '@/types/domain';

const NAV_GROUPS: Array<{
  title: string;
  items: Array<{
    href: string;
    label: string;
    perm?: PermissionCode;
    icon: React.ComponentType<{ className?: string }>;
  }>;
}> = [
  {
    title: 'Overview',
    items: [
      { href: '/admin', label: 'Dashboard', perm: 'dashboard:view', icon: LayoutDashboard },
    ],
  },
  {
    title: 'Membership & Lineage',
    items: [
      { href: '/admin/members', label: 'Members', perm: 'members:read', icon: Users },
      { href: '/admin/applications', label: 'Applications', perm: 'applications:read', icon: ClipboardCheck },
      { href: '/admin/genealogy', label: 'Genealogy', perm: 'genealogy:read', icon: GitBranch },
      { href: '/admin/branches', label: 'Family Branches', perm: 'branches:manage', icon: Building2 },
      { href: '/admin/committee', label: 'Committee', perm: 'committee:manage', icon: Award },
    ],
  },
  {
    title: 'Programs & Content',
    items: [
      { href: '/admin/news', label: 'News', perm: 'content:manage', icon: Newspaper },
      { href: '/admin/announcements', label: 'Announcements', perm: 'content:manage', icon: Megaphone },
      { href: '/admin/events', label: 'Events & Registrations', perm: 'events:manage', icon: Calendar },
      { href: '/admin/scholarships', label: 'Scholarships', perm: 'scholarships:manage', icon: GraduationCap },
      { href: '/admin/archive', label: 'Digital Archive', perm: 'archive:read', icon: Archive },
    ],
  },
  {
    title: 'Governance & System',
    items: [
      { href: '/admin/users', label: 'User Management', perm: 'users:read', icon: UserCog },
      { href: '/admin/roles', label: 'Roles & Permissions', perm: 'roles:manage', icon: KeyRound },
      { href: '/admin/audit-logs', label: 'Audit Logs', perm: 'audit:read', icon: ShieldAlert },
      { href: '/admin/settings', label: 'Website Settings', perm: 'settings:manage', icon: Settings },
      { href: '/admin/translations', label: 'Translations', perm: 'settings:manage', icon: Languages },
    ],
  },
];

export function AdminShell({
  roles,
  permissions,
  displayName,
  children,
}: {
  roles: RoleCode[];
  permissions: PermissionCode[];
  displayName: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isSuper = roles.includes('SUPER_ADMIN');
  const canSee = (perm?: PermissionCode) =>
    !perm || isSuper || permissions.includes(perm);

  const navContent = (
    <div className="flex h-full flex-col justify-between bg-heritage-charcoal text-heritage-ivory">
      <div className="space-y-6 p-4 overflow-y-auto">
        <Link href="/" className="flex items-center gap-3 border-b border-white/10 pb-4">
          <AssociationLogo size={36} />
          <div className="leading-tight">
            <p className="font-serif text-sm font-bold text-white">Lim Admin</p>
            <p className="text-[10px] text-heritage-gold-light">泰國林氏宗親總會</p>
          </div>
        </Link>

        <div className="space-y-5">
          {NAV_GROUPS.map((group) => {
            const visibleItems = group.items.filter((i) => canSee(i.perm));
            if (visibleItems.length === 0) return null;
            return (
              <div key={group.title} className="space-y-1">
                <p className="px-2 text-[10px] font-semibold uppercase tracking-wider text-heritage-gold-light/75">
                  {group.title}
                </p>
                {visibleItems.map((item) => {
                  const Icon = item.icon;
                  const active =
                    item.href === '/admin'
                      ? pathname === '/admin'
                      : pathname.startsWith(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setSidebarOpen(false)}
                      className={cn(
                        'flex items-center gap-2.5 rounded-md px-2.5 py-2 text-xs font-medium transition-colors',
                        active
                          ? 'bg-heritage-red text-white'
                          : 'text-heritage-ivory/80 hover:bg-white/10 hover:text-white'
                      )}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>

      <div className="border-t border-white/10 p-4 text-xs space-y-2">
        <p className="font-medium text-white truncate">{displayName}</p>
        <div className="flex flex-wrap gap-1">
          {roles.map((r) => (
            <Badge key={r} variant="gold" className="text-[10px]">
              {r}
            </Badge>
          ))}
        </div>
        <div className="flex gap-3 pt-1 text-[11px] text-heritage-gold-light">
          <Link href="/" className="hover:underline">
            Public Site
          </Link>
          <Link href="/member/dashboard" className="hover:underline">
            Member Portal
          </Link>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-heritage-ivory">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">{navContent}</aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-64">{navContent}</div>
          <button
            type="button"
            className="flex-1 bg-black/50"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          />
        </div>
      )}

      <div className="flex flex-1 flex-col min-w-0">
        <header className="flex h-14 items-center justify-between border-b border-heritage-gold/30 bg-white px-4 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen((p) => !p)}
              className="rounded-md border border-heritage-gold/40 p-1.5 lg:hidden"
              aria-label="Toggle Admin Menu"
            >
              {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <div className="flex items-center gap-2 text-sm font-semibold text-heritage-red">
              <FileText className="h-4 w-4" />
              <span>Administration Console</span>
            </div>
          </div>
          <LanguageSwitcher />
        </header>

        <main className="flex-1 p-4 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
