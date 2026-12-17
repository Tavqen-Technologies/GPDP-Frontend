import { SarpanchWardsView } from '@/features/sarpanch/components/SarpanchWardsView';

export default async function SarpanchWardDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <SarpanchWardsView initialWard={id} />;
}
