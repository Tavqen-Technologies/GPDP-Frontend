import { ProtectedRoleWorkspace } from '@/features/auth';
import { USER_ROLES } from '@/types';

export default function SarpanchLandingPage() {
  return <ProtectedRoleWorkspace role={USER_ROLES.SARPANCH} />;
}
