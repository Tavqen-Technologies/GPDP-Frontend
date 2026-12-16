import { ProtectedRoleWorkspace } from '@/features/auth';
import { USER_ROLES } from '@/types';

export default function GrsLandingPage() {
  return <ProtectedRoleWorkspace role={USER_ROLES.GRS} />;
}
