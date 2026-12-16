'use client';

import type { ReactNode } from 'react';
import { USER_ROLES } from '@/types';
import { DashboardShell } from '../shared/DashboardShell';

export interface SuperAdminLayoutProps {
  children: ReactNode;
  unreadNotifications?: number;
  onLogout?: () => void;
}

export function SuperAdminLayout({
  children,
  unreadNotifications = 0,
  onLogout,
}: SuperAdminLayoutProps) {
  return (
    <DashboardShell
      role={USER_ROLES.TAVQEN_ADMIN}
      portalSubtitle="TAVQEN Technologies Platform Administration"
      unreadNotifications={unreadNotifications}
      onLogout={onLogout}
    >
      {children}
    </DashboardShell>
  );
}
