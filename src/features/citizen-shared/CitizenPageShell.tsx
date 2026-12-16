'use client';

import type { ReactNode } from 'react';
import { AuthRouteGuard } from '@/features/auth';
import { USER_ROLES } from '@/types';

/**
 * Guards protected citizen pages inside `(citizen)/layout.tsx` (which already renders CitizenLayout).
 */
export function CitizenPageShell({ children }: { children: ReactNode }) {
  return <AuthRouteGuard requiredRole={USER_ROLES.CITIZEN}>{children}</AuthRouteGuard>;
}
