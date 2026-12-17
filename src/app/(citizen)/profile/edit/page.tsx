import { CitizenPageShell } from '@/features/citizen-shared';
import { CitizenEditProfileView } from '@/features/profile';

export default function ProfileEditPage() {
  return (
    <CitizenPageShell>
      <CitizenEditProfileView />
    </CitizenPageShell>
  );
}
