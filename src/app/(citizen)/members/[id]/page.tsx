import { MemberDetailView } from '@/features/members';

export default async function MemberDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <MemberDetailView memberId={id} />;
}
