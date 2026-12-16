'use client';

import type { ReactNode } from 'react';
import { useCurrentUser } from '@/hooks/use-current-user';
import type { UserRole } from '@/types';

interface RoleGuardProps {
  allowedRoles: readonly UserRole[];
  fallback?: ReactNode;
  children: ReactNode;
}

/**
 * UI-level role guard (deny-by-default).
 * Backend APIs must independently enforce real authorization.
 */
export function RoleGuard({ allowedRoles, fallback = null, children }: RoleGuardProps) {
  const { isAuthenticated, activeRole } = useCurrentUser();

  if (!isAuthenticated || !activeRole || !allowedRoles.includes(activeRole)) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}
