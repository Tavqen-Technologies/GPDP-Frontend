import { ProtectedRoleWorkspace } from '@/features/auth';
import { USER_ROLES } from '@/types';

export default function KotwarLandingPage() {
  return <ProtectedRoleWorkspace role={USER_ROLES.KOTWAR} />;
}
