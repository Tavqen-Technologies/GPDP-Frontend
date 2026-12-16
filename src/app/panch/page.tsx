import { ProtectedRoleWorkspace } from '@/features/auth';
import { USER_ROLES } from '@/types';

export default function PanchLandingPage() {
  return <ProtectedRoleWorkspace role={USER_ROLES.PANCH} />;
}
