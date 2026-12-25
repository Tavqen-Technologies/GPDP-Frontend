import { UserManagementModule } from '@/features/user-management';

export default function AdminUsersPage() {
  return <UserManagementModule roleSlug="admin" />;
}
