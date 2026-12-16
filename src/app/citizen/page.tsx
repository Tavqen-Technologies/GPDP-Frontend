import { ProtectedRoleWorkspace } from '@/features/auth';
import { USER_ROLES } from '@/types';

export default function CitizenLandingPage() {
  return <ProtectedRoleWorkspace role={USER_ROLES.CITIZEN} />;
}
