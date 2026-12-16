import { ProtectedRoleWorkspace } from '@/features/auth';
import { USER_ROLES } from '@/types';

export default function BusinessLandingPage() {
  return <ProtectedRoleWorkspace role={USER_ROLES.BUSINESS_OWNER} />;
}
