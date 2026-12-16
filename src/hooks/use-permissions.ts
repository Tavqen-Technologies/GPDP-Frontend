'use client';

import { useActiveRole } from '@/store';
import type { Permission } from '@/types';
import {
  canAccessRoute,
  getAllowedNavigation,
  getRoleDashboard,
  hasAllPermissions,
  hasAnyPermission,
  hasPermission,
} from '@/utils/permissions';

export function usePermissions() {
  const activeRole = useActiveRole();

  return {
    role: activeRole,
    can: (permission: Permission) => hasPermission(activeRole, permission),
    canAny: (permissions: readonly Permission[]) => hasAnyPermission(activeRole, permissions),
    canAll: (permissions: readonly Permission[]) => hasAllPermissions(activeRole, permissions),
    canAccessRoute: (pathname: string) => canAccessRoute(activeRole, pathname),
    dashboardRoute: getRoleDashboard(activeRole),
    allowedNavigation: getAllowedNavigation(activeRole),
  };
}
