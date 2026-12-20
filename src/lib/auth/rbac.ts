import type {
  AuthContext,
  MemberRecord,
  PermissionCode,
  RoleCode,
  UserRoleAssignment,
} from '@/types/domain';
import { normalizeLocale } from '@/i18n';
import { createServerSupabaseClient } from '@/lib/supabase/server';

export const SYSTEM_ROLES: RoleCode[] = [
  'SUPER_ADMIN',
  'PRESIDENT',
  'VICE_PRESIDENT',
  'SECRETARY',
  'TREASURER',
  'REGISTRAR',
  'GENEALOGY_OFFICER',
  'SCHOLARSHIP_OFFICER',
  'BRANCH_ADMIN',
  'EDITOR',
  'AUDITOR',
  'MEMBER',
];

export const ALL_PERMISSIONS: PermissionCode[] = [
  'dashboard:view',
  'members:read',
  'members:manage',
  'applications:read',
  'applications:review',
  'genealogy:read',
  'genealogy:manage',
  'branches:manage',
  'committee:manage',
  'content:manage',
  'events:manage',
  'scholarships:manage',
  'archive:read',
  'archive:manage',
  'users:read',
  'users:manage',
  'roles:manage',
  'audit:read',
  'settings:manage',
];

export async function getAuthContext(): Promise<AuthContext | null> {
  const supabase = createServerSupabaseClient();
  if (!supabase) return null;

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) return null;

  const [{ data: profile }, { data: userRoles }, { data: member }] = await Promise.all([
    supabase
      .from('profiles')
      .select('display_name, preferred_locale, email')
      .eq('id', user.id)
      .maybeSingle(),
    supabase
      .from('user_roles')
      .select(
        `
        branch_id,
        roles (
          code,
          role_permissions (
            permissions ( code )
          )
        )
      `
      )
      .eq('user_id', user.id),
    supabase
      .from('members')
      .select('*')
      .eq('profile_id', user.id)
      .is('deleted_at', null)
      .maybeSingle(),
  ]);

  const roles: UserRoleAssignment[] = [];
  const permissionSet = new Set<PermissionCode>();

  for (const row of userRoles ?? []) {
    const roleData = row.roles as unknown as {
      code: RoleCode;
      role_permissions?: Array<{ permissions: { code: PermissionCode } | null }>;
    } | null;

    if (!roleData) continue;

    roles.push({
      roleCode: roleData.code,
      branchId: row.branch_id ?? null,
    });

    if (roleData.code === 'SUPER_ADMIN') {
      ALL_PERMISSIONS.forEach((p) => permissionSet.add(p));
    } else {
      for (const rp of roleData.role_permissions ?? []) {
        if (rp.permissions?.code) {
          permissionSet.add(rp.permissions.code);
        }
      }
    }
  }

  return {
    userId: user.id,
    email: profile?.email ?? user.email ?? null,
    displayName: profile?.display_name ?? null,
    locale: normalizeLocale(profile?.preferred_locale),
    roles,
    permissions: Array.from(permissionSet),
    member: (member as MemberRecord | null) ?? null,
  };
}

export function hasPermission(
  ctx: AuthContext | null,
  permission: PermissionCode,
  branchId?: string | null
): boolean {
  if (!ctx) return false;

  const isSuperAdmin = ctx.roles.some((r) => r.roleCode === 'SUPER_ADMIN');
  if (isSuperAdmin) return true;

  if (!ctx.permissions.includes(permission)) return false;

  // If a branchId is specified, user must have a global role (branchId === null)
  // OR an explicit assignment for the target branch.
  if (branchId) {
    return ctx.roles.some(
      (r) => r.branchId === null || r.branchId === branchId
    );
  }

  return true;
}

export function getScopedBranchIds(ctx: AuthContext | null): string[] | null {
  if (!ctx) return [];
  const hasGlobalScope = ctx.roles.some(
    (r) => r.roleCode !== 'MEMBER' && r.branchId === null
  );
  if (hasGlobalScope) return null; // null means unrestricted across all branches
  return ctx.roles
    .filter((r) => r.branchId !== null)
    .map((r) => r.branchId as string);
}

export async function requireAuth(): Promise<AuthContext> {
  const ctx = await getAuthContext();
  if (!ctx) {
    throw new Error('UNAUTHORIZED');
  }
  return ctx;
}

export async function requirePermission(
  permission: PermissionCode,
  branchId?: string | null
): Promise<AuthContext> {
  const ctx = await requireAuth();
  if (!hasPermission(ctx, permission, branchId)) {
    throw new Error('FORBIDDEN');
  }
  return ctx;
}
