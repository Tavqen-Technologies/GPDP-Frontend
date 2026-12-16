'use client';

import type { ReactNode } from 'react';
import { USER_ROLES, type UserRole } from '@/types';
import { DashboardShell } from '../shared/DashboardShell';

export type OfficialDashboardRole = Exclude<
  UserRole,
  typeof USER_ROLES.CITIZEN | typeof USER_ROLES.TAVQEN_ADMIN
>;

export interface OfficialDashboardLayoutProps {
  role: OfficialDashboardRole;
  children: ReactNode;
  unreadNotifications?: number;
  onLogout?: () => void;
}

export function OfficialDashboardLayout({
  role,
  children,
  unreadNotifications = 0,
  onLogout,
}: OfficialDashboardLayoutProps) {
  return (
    <DashboardShell
      role={role}
      portalSubtitle="Gram Panchayat Official Workspace"
      unreadNotifications={unreadNotifications}
      onLogout={onLogout}
    >
      {children}
    </DashboardShell>
  );
}
