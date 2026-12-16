import { CitizenPageShell } from '@/features/citizen-shared';
import { ComplaintDetailView } from '@/features/complaints';

export default async function ComplaintDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <CitizenPageShell>
      <ComplaintDetailView complaintId={id} />
    </CitizenPageShell>
  );
}
