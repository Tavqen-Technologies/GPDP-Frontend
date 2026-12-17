import type { ReactNode } from 'react';
import { RolePortalLayout, RoleRouteGuard } from '@/features/portals';

export default function PortalGroupLayout({ children }: { children: ReactNode }) {
  return (
    <RoleRouteGuard roleSlug="business">
      <RolePortalLayout roleSlug="business">{children}</RolePortalLayout>
    </RoleRouteGuard>
  );
}
