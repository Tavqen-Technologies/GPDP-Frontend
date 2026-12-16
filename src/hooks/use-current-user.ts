'use client';

import { useActiveRole, useAuthStatus, useAuthUser } from '@/store';

export function useCurrentUser() {
  const user = useAuthUser();
  const activeRole = useActiveRole();
  const status = useAuthStatus();

  return {
    user,
    activeRole,
    status,
    isAuthenticated: status === 'authenticated' && user !== null,
  };
}
