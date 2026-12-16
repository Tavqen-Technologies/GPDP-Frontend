import { ProtectedRoleWorkspace } from '@/features/auth';
import { USER_ROLES } from '@/types';

export default function MateLandingPage() {
  return <ProtectedRoleWorkspace role={USER_ROLES.MATE} />;
}
