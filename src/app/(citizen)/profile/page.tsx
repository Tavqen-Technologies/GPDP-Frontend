import { CitizenPageShell } from '@/features/citizen-shared';
import { CitizenProfileView } from '@/features/profile';

export default function ProfilePage() {
  return (
    <CitizenPageShell>
      <CitizenProfileView />
    </CitizenPageShell>
  );
}
