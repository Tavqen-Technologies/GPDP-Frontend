import { ROLE_NAVIGATION_CONFIG } from '@/config/navigation.config';
import { ROLE_PERMISSIONS } from '@/config/permissions.config';
import { ROLES_CONFIG } from '@/config/roles.config';
import {
  isCitizenProtectedRoute,
  isPublicCitizenOrAuthRoute,
  ROLE_ROUTE_PREFIX,
  ROUTES,
} from '@/config/routes.config';
import { type Permission, type RoleNavigationItem, USER_ROLES, type UserRole } from '@/types';

function getRolePermissions(role: UserRole | null | undefined): readonly Permission[] {
  if (!role) {
    return [];
  }
  return ROLE_PERMISSIONS[role] ?? [];
}

/**
 * Deny-by-default check for a single permission.
 */
export function hasPermission(
  role: UserRole | null | undefined,
  permission: Permission | null | undefined,
): boolean {
  if (!role || !permission) {
    return false;
  }
  return getRolePermissions(role).includes(permission);
}

/**
 * Returns true if the role possesses at least one of the specified permissions.
 * Empty permission list returns false (deny-by-default).
 */
export function hasAnyPermission(
  role: UserRole | null | undefined,
  permissions: readonly Permission[],
): boolean {
  if (!role || permissions.length === 0) {
    return false;
  }
  const assigned = getRolePermissions(role);
  return permissions.some((permission) => assigned.includes(permission));
}

/**
 * Returns true if the role possesses every specified permission.
 * Empty permission list returns false (deny-by-default).
 */
export function hasAllPermissions(
  role: UserRole | null | undefined,
  permissions: readonly Permission[],
): boolean {
  if (!role || permissions.length === 0) {
    return false;
  }
  const assigned = getRolePermissions(role);
  return permissions.every((permission) => assigned.includes(permission));
}

/**
 * Resolves the default dashboard route for a valid role, falling back to login.
 */
export function getRoleDashboard(role: UserRole | null | undefined): string {
  if (!role) {
    return ROUTES.AUTH.LOGIN;
  }
  return ROLES_CONFIG[role]?.defaultDashboard ?? ROUTES.AUTH.LOGIN;
}

/**
 * Filters role navigation items by checking required permissions.
 */
export function getAllowedNavigation(
  role: UserRole | null | undefined,
): readonly RoleNavigationItem[] {
  if (!role) {
    return [];
  }

  const items = ROLE_NAVIGATION_CONFIG[role] ?? [];
  return items.filter(
    (item) =>
      item.requiredPermissions.length === 0 || hasAllPermissions(role, item.requiredPermissions),
  );
}

/**
 * Checks whether a role can access a given route path (deny-by-default).
 * Public routes are allowed for all callers; role-prefixed routes require matching role.
 */
export function canAccessRoute(role: UserRole | null | undefined, pathname: string): boolean {
  const normalizedPath = pathname.split('?')[0]?.split('#')[0] ?? '';

  if (isPublicCitizenOrAuthRoute(normalizedPath)) {
    return true;
  }

  if (!role) {
    return false;
  }

  if (normalizedPath === ROUTES.AUTH.COMPLETE_PROFILE) {
    return true;
  }

  if (isCitizenProtectedRoute(normalizedPath)) {
    return role === USER_ROLES.CITIZEN;
  }

  const expectedPrefix = ROLE_ROUTE_PREFIX[role];
  if (!expectedPrefix || expectedPrefix === ROUTES.HOME) {
    return false;
  }

  return normalizedPath === expectedPrefix || normalizedPath.startsWith(`${expectedPrefix}/`);
}
