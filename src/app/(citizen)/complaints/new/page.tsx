import { CitizenPageShell } from '@/features/citizen-shared';
import { ComplaintRegistrationView } from '@/features/complaints';

export default function NewComplaintPage() {
  return (
    <CitizenPageShell>
      <ComplaintRegistrationView />
    </CitizenPageShell>
  );
}
