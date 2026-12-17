import { SarpanchApprovalDetailView } from '@/features/sarpanch/components/SarpanchApprovalsView';

export default async function SarpanchApprovalDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <SarpanchApprovalDetailView id={id} />;
}
