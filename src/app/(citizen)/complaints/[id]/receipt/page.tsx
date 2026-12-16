import { CitizenPageShell } from '@/features/citizen-shared';
import { ComplaintReceiptView } from '@/features/complaints';

export default async function ComplaintReceiptPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <CitizenPageShell>
      <ComplaintReceiptView complaintId={id} />
    </CitizenPageShell>
  );
}
