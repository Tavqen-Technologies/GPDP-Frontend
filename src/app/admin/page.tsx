import { ProtectedRoleWorkspace } from '@/features/auth';
import { USER_ROLES } from '@/types';

export default function AdminLandingPage() {
  return <ProtectedRoleWorkspace role={USER_ROLES.TAVQEN_ADMIN} />;
}
