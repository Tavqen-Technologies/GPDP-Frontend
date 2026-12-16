import { ProtectedRoleWorkspace } from '@/features/auth';
import { USER_ROLES } from '@/types';

export default function SahayakSachivLandingPage() {
  return <ProtectedRoleWorkspace role={USER_ROLES.SAHAYAK_SACHIV} />;
}
