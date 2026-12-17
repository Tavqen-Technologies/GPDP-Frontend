import type { ReactNode } from 'react';
import { RolePortalLayout, RoleRouteGuard } from '@/features/portals';

export default function PortalGroupLayout({ children }: { children: ReactNode }) {
  return (
    <RoleRouteGuard roleSlug="grs">
      <RolePortalLayout roleSlug="grs">{children}</RolePortalLayout>
    </RoleRouteGuard>
  );
}
