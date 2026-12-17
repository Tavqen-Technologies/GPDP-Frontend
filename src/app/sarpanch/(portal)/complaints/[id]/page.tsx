import { SarpanchComplaintDetailView } from '@/features/sarpanch/components/SarpanchComplaintsView';

export default async function SarpanchComplaintDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <SarpanchComplaintDetailView id={id} />;
}
