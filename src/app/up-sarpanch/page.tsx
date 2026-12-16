import { ProtectedRoleWorkspace } from '@/features/auth';
import { USER_ROLES } from '@/types';

export default function UpSarpanchLandingPage() {
  return <ProtectedRoleWorkspace role={USER_ROLES.UP_SARPANCH} />;
}
