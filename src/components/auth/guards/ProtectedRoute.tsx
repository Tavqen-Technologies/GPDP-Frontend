import type { ReactNode } from 'react';
import { AuthRouteGuard } from '@/features/auth/components/AuthRouteGuard';
import type { UserRole } from '@/types';

export function ProtectedRoute({
  requiredRole,
  children,
}: {
  requiredRole?: UserRole;
  children: ReactNode;
}) {
  return <AuthRouteGuard requiredRole={requiredRole}>{children}</AuthRouteGuard>;
}
