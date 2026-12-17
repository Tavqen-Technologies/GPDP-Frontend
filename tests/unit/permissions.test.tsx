import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { PermissionGuard } from '@/components/common/permission-guard';
import { RoleGuard } from '@/components/common/role-guard';
import { ALL_USER_ROLES } from '@/config/roles.config';
import { ROUTES } from '@/config/routes.config';
import { SYNTHETIC_MOCK_CITIZEN } from '@/mocks/data/village.data';
import { useAuthStore } from '@/store';
import { PERMISSIONS, USER_ROLES, type Permission, type UserRole } from '@/types';
import {
  canAccessRoute,
  getAllowedNavigation,
  getRoleDashboard,
  hasAllPermissions,
  hasAnyPermission,
  hasPermission,
} from '@/utils/permissions';

describe('RBAC permissions & role utilities', () => {
  afterEach(() => {
    useAuthStore.getState().clearSession();
  });

  it('defines exactly 11 user roles', () => {
    expect(ALL_USER_ROLES).toHaveLength(11);
  });

  it('denies by default for undefined roles or permissions', () => {
    expect(hasPermission(null, PERMISSIONS.NOTICE_READ)).toBe(false);
    expect(hasPermission(undefined, PERMISSIONS.NOTICE_READ)).toBe(false);
    expect(hasPermission('UNKNOWN_ROLE' as UserRole, PERMISSIONS.NOTICE_READ)).toBe(false);
    expect(hasPermission(USER_ROLES.CITIZEN, 'unknown:perm' as Permission)).toBe(false);
    expect(hasAnyPermission(USER_ROLES.CITIZEN, [])).toBe(false);
    expect(hasAllPermissions(USER_ROLES.CITIZEN, [])).toBe(false);
  });

  it('enforces role-specific permission boundaries', () => {
    expect(hasPermission(USER_ROLES.CITIZEN, PERMISSIONS.COMPLAINT_CREATE)).toBe(true);
    expect(hasPermission(USER_ROLES.CITIZEN, PERMISSIONS.NOTICE_PUBLISH)).toBe(false);
    expect(hasPermission(USER_ROLES.SARPANCH, PERMISSIONS.NOTICE_PUBLISH)).toBe(true);
    expect(hasPermission(USER_ROLES.TAVQEN_ADMIN, PERMISSIONS.ROLE_MANAGE)).toBe(true);
    expect(
      hasAllPermissions(USER_ROLES.SACHIV, [PERMISSIONS.NOTICE_CREATE, PERMISSIONS.NOTICE_PUBLISH]),
    ).toBe(true);
    expect(
      hasAnyPermission(USER_ROLES.MATE, [PERMISSIONS.ATTENDANCE_MARK, PERMISSIONS.SETTINGS_MANAGE]),
    ).toBe(true);
  });

  it('resolves role dashboards and enforces route access per role', () => {
    expect(getRoleDashboard(null)).toBe(ROUTES.AUTH.LOGIN);
    expect(getRoleDashboard(USER_ROLES.CITIZEN)).toBe(ROUTES.CITIZEN.ROOT);
    expect(getRoleDashboard(USER_ROLES.TAVQEN_ADMIN)).toBe(ROUTES.ADMIN.ROOT);

    expect(canAccessRoute(null, ROUTES.HOME)).toBe(true);
    expect(canAccessRoute(null, ROUTES.CITIZEN.NOTICES)).toBe(true);
    expect(canAccessRoute(null, ROUTES.CITIZEN.SCHEMES)).toBe(true);
    expect(canAccessRoute(null, ROUTES.CITIZEN.GRAM_SABHA)).toBe(true);
    expect(canAccessRoute(null, ROUTES.CITIZEN.COMPLAINTS)).toBe(false);
    expect(canAccessRoute(null, ROUTES.CITIZEN.PROFILE)).toBe(false);
    expect(canAccessRoute(USER_ROLES.CITIZEN, ROUTES.CITIZEN.COMPLAINTS)).toBe(true);
    expect(canAccessRoute(USER_ROLES.CITIZEN, ROUTES.ADMIN.DASHBOARD)).toBe(false);
    expect(canAccessRoute(USER_ROLES.SARPANCH, ROUTES.SARPANCH.DASHBOARD)).toBe(true);
  });

  it('returns filtered navigation items for valid roles and empty for null', () => {
    expect(getAllowedNavigation(null)).toEqual([]);
    const citizenNav = getAllowedNavigation(USER_ROLES.CITIZEN);
    expect(citizenNav.some((item) => item.href === ROUTES.CITIZEN.COMPLAINTS)).toBe(true);
  });

  it('gates UI via RoleGuard and PermissionGuard', () => {
    render(
      <>
        <RoleGuard allowedRoles={[USER_ROLES.SARPANCH]} fallback={<span>DeniedRole</span>}>
          <span>AllowedRole</span>
        </RoleGuard>
        <PermissionGuard
          permissions={[PERMISSIONS.NOTICE_PUBLISH]}
          fallback={<span>DeniedPerm</span>}
        >
          <span>AllowedPerm</span>
        </PermissionGuard>
      </>,
    );

    expect(screen.getByText('DeniedRole')).toBeInTheDocument();
    expect(screen.getByText('DeniedPerm')).toBeInTheDocument();

    useAuthStore.getState().mockLogin({ user: SYNTHETIC_MOCK_CITIZEN });
    render(
      <PermissionGuard
        permissions={[PERMISSIONS.COMPLAINT_CREATE]}
        fallback={<span>DeniedCitizen</span>}
      >
        <span>CitizenCanCreate</span>
      </PermissionGuard>,
    );
    expect(screen.getByText('CitizenCanCreate')).toBeInTheDocument();
  });
});
