import { CitizenPageShell } from '@/features/citizen-shared';
import { NotificationCenterView } from '@/features/notifications';

export default function NotificationsPage() {
  return (
    <CitizenPageShell>
      <NotificationCenterView />
    </CitizenPageShell>
  );
}
