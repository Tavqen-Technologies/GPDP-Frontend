import type { ReactNode } from 'react';
import { RolePortalLayout, RoleRouteGuard } from '@/features/portals';

export default function PortalGroupLayout({ children }: { children: ReactNode }) {
  return (
    <RoleRouteGuard roleSlug="sahayak-sachiv">
      <RolePortalLayout roleSlug="sahayak-sachiv">{children}</RolePortalLayout>
    </RoleRouteGuard>
  );
}
