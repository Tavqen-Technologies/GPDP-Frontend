import type { ReactNode } from 'react';
import { usePermissions } from '@/hooks/usePermissions';
import { useAuthStore } from '@/store';
import type { Permission, UserRole } from '@/types';
import { canAccessPanchayatData } from '@/utils/authorization';

export interface CanAccessProps {
  allowedRoles?: readonly UserRole[];
  permissions?: readonly Permission[];
  requireAll?: boolean;
  panchayatId?: string;
  isPrivateVillageRecord?: boolean;
  fallback?: ReactNode;
  children: ReactNode;
}

/**
 * Declarative UI visibility gate checking role, granular permissions, and Panchayat isolation.
 */
export function CanAccess({
  allowedRoles,
  permissions,
  requireAll = true,
  panchayatId,
  isPrivateVillageRecord = true,
  fallback = null,
  children,
}: CanAccessProps) {
  const { role, canAny, canAll } = usePermissions();
  const user = useAuthStore((state) => state.user);

  if (!role) return <>{fallback}</>;
  if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(role)) {
    return <>{fallback}</>;
  }
  if (permissions && permissions.length > 0) {
    const allowed = requireAll ? canAll(permissions) : canAny(permissions);
    if (!allowed) return <>{fallback}</>;
  }
  if (
    panchayatId &&
    !canAccessPanchayatData(
      { role, panchayatId: user?.panchayatId ?? user?.villageId },
      panchayatId,
      isPrivateVillageRecord,
    )
  ) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}
