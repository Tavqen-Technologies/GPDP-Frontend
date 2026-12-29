import type { ReactNode } from 'react';
import { Outlet } from 'react-router-dom';
import { AuthRouteGuard } from '@/features/auth';
import { USER_ROLES } from '@/types';

/**
 * Guards protected citizen pages inside the citizen layout route (which already renders CitizenLayout).
 */
export function CitizenPageShell({ children }: { children?: ReactNode }) {
  return (
    <AuthRouteGuard requiredRole={USER_ROLES.CITIZEN} showLoaderBackground={false}>
      {children ?? <Outlet />}
    </AuthRouteGuard>
  );
}
