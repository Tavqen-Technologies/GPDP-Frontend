import { CitizenPageShell } from '@/features/citizen-shared';
import { MyComplaintsView } from '@/features/complaints';

export default function ComplaintsPage() {
  return (
    <CitizenPageShell>
      <MyComplaintsView />
    </CitizenPageShell>
  );
}
