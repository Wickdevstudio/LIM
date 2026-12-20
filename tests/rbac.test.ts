import { describe, expect, it } from 'vitest';
import { getScopedBranchIds, hasPermission } from '@/lib/auth/rbac';
import type { AuthContext } from '@/types/domain';

const branchA = '11111111-1111-4111-8111-111111111101';
const branchB = '11111111-1111-4111-8111-111111111102';

describe('RBAC Permission & Branch Scope Enforcement', () => {
  it('denies all permissions when unauthenticated', () => {
    expect(hasPermission(null, 'dashboard:view')).toBe(false);
    expect(hasPermission(null, 'members:read')).toBe(false);
  });

  it('grants SUPER_ADMIN unrestricted global and branch access', () => {
    const ctx: AuthContext = {
      userId: 'u-1',
      email: 'super@lim.or.th',
      displayName: 'Super',
      locale: 'th',
      roles: [{ roleCode: 'SUPER_ADMIN', branchId: null }],
      permissions: [],
      member: null,
    };
    expect(hasPermission(ctx, 'roles:manage')).toBe(true);
    expect(hasPermission(ctx, 'members:manage', branchB)).toBe(true);
    expect(getScopedBranchIds(ctx)).toBeNull();
  });

  it('restricts BRANCH_ADMIN to their authorized branch only', () => {
    const ctx: AuthContext = {
      userId: 'u-2',
      email: 'branch@lim.or.th',
      displayName: 'Branch Admin',
      locale: 'th',
      roles: [{ roleCode: 'BRANCH_ADMIN', branchId: branchA }],
      permissions: ['dashboard:view', 'members:read', 'applications:review'],
      member: null,
    };
    expect(hasPermission(ctx, 'applications:review', branchA)).toBe(true);
    expect(hasPermission(ctx, 'applications:review', branchB)).toBe(false);
    expect(hasPermission(ctx, 'roles:manage')).toBe(false);
    expect(getScopedBranchIds(ctx)).toEqual([branchA]);
  });
});
