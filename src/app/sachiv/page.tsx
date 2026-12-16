import { ProtectedRoleWorkspace } from '@/features/auth';
import { USER_ROLES } from '@/types';

export default function SachivLandingPage() {
  return <ProtectedRoleWorkspace role={USER_ROLES.SACHIV} />;
}
