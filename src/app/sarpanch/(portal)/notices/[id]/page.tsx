import { SarpanchNoticeDetailView } from '@/features/sarpanch/components/SarpanchNoticesView';

export default async function SarpanchNoticeDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <SarpanchNoticeDetailView id={id} />;
}
