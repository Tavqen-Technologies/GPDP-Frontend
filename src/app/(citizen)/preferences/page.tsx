import { CitizenPageShell } from '@/features/citizen-shared';
import { CitizenPreferencesView } from '@/features/profile';

export default function PreferencesPage() {
  return (
    <CitizenPageShell>
      <CitizenPreferencesView />
    </CitizenPageShell>
  );
}
