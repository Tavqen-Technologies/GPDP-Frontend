import { NoticeDetailView } from '@/features/notices';

export default async function NoticeDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <NoticeDetailView noticeId={id} />;
}
