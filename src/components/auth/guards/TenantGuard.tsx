import type { ReactNode } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { USER_ROLES } from '@/types';
import { canAccessPanchayatData } from '@/utils/authorization';

export function TenantGuard({
  panchayatId,
  isPrivateVillageRecord = true,
  fallback = null,
  children,
}: {
  panchayatId: string;
  isPrivateVillageRecord?: boolean;
  fallback?: ReactNode;
  children: ReactNode;
}) {
  const { user, activeRole, isAuthenticated } = useAuth();
  if (!isAuthenticated || !activeRole) return <>{fallback}</>;

  const allowed = canAccessPanchayatData(
    {
      role: activeRole,
      panchayatId: user?.panchayatId ?? user?.villageId ?? (activeRole === USER_ROLES.TAVQEN_ADMIN ? 'GP-001' : ''),
    },
    panchayatId,
    isPrivateVillageRecord,
  );

  return allowed ? <>{children}</> : <>{fallback}</>;
}
