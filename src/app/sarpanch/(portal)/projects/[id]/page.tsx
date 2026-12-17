import { SarpanchProjectDetailView } from '@/features/sarpanch/components/SarpanchProjectsView';

export default async function SarpanchProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <SarpanchProjectDetailView id={id} />;
}
