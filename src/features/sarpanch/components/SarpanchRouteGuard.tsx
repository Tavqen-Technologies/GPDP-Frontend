'use client';

import { useRouter } from 'next/navigation';
import { type ReactNode, useEffect } from 'react';
import { GPDPBrandLoader } from '@/components/common/GPDPBrandLoader';
import { ROUTES } from '@/config/routes.config';
import { useAuthStore } from '@/store';
import { USER_ROLES } from '@/types';

/**
 * Protects all authenticated /sarpanch/* dashboard routes.
 * Keeps Sarpanch login flow cleanly at /sarpanch while isolating other roles.
 */
export function SarpanchRouteGuard({ children }: { children: ReactNode }) {
  const router = useRouter();
  const status = useAuthStore((state) => state.status);
  const activeRole = useAuthStore((state) => state.activeRole);

  const isAllowed = status === 'authenticated' && activeRole === USER_ROLES.SARPANCH;

  useEffect(() => {
    if (status === 'pending_verification') {
      router.replace(ROUTES.SARPANCH.PENDING_VERIFICATION);
      return;
    }

    if (status === 'unauthenticated' || !activeRole) {
      router.replace(ROUTES.SARPANCH.ROOT);
      return;
    }

    if (activeRole !== USER_ROLES.SARPANCH) {
      router.replace(ROUTES.SARPANCH.ACCESS_DENIED);
    }
  }, [activeRole, router, status]);

  if (!isAllowed) {
    return <GPDPBrandLoader fullScreen />;
  }

  return <>{children}</>;
}
