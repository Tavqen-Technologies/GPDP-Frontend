'use client';

import {
  CitizenLayout,
  OfficialDashboardLayout,
  type OfficialDashboardRole,
  SuperAdminLayout,
} from '@/components/layouts';
import { USER_ROLES, type UserRole } from '@/types';
import { AuthRouteGuard } from './AuthRouteGuard';
import { RoleLandingShell } from './RoleLandingShell';

export function ProtectedRoleWorkspace({ role }: { role: UserRole }) {
  if (role === USER_ROLES.CITIZEN) {
    return (
      <AuthRouteGuard requiredRole={role}>
        <CitizenLayout>
          <RoleLandingShell role={role} />
        </CitizenLayout>
      </AuthRouteGuard>
    );
  }

  if (role === USER_ROLES.TAVQEN_ADMIN) {
    return (
      <AuthRouteGuard requiredRole={role}>
        <SuperAdminLayout>
          <RoleLandingShell role={role} />
        </SuperAdminLayout>
      </AuthRouteGuard>
    );
  }

  return (
    <AuthRouteGuard requiredRole={role}>
      <OfficialDashboardLayout role={role as OfficialDashboardRole}>
        <RoleLandingShell role={role} />
      </OfficialDashboardLayout>
    </AuthRouteGuard>
  );
}
