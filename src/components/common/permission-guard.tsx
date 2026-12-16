'use client';

import type { ReactNode } from 'react';
import { usePermissions } from '@/hooks/use-permissions';
import type { Permission } from '@/types';

interface PermissionGuardProps {
  permissions: readonly Permission[];
  requireAll?: boolean;
  fallback?: ReactNode;
  children: ReactNode;
}

/**
 * UI-level permission guard (deny-by-default).
 * Backend APIs must independently enforce real authorization.
 */
export function PermissionGuard({
  permissions,
  requireAll = false,
  fallback = null,
  children,
}: PermissionGuardProps) {
  const { role, canAll, canAny } = usePermissions();

  if (!role || permissions.length === 0) {
    return <>{fallback}</>;
  }

  const allowed = requireAll ? canAll(permissions) : canAny(permissions);
  if (!allowed) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}
