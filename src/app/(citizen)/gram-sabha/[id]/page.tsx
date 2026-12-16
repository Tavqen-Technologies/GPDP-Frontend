import { GramSabhaDetailView } from '@/features/gram-sabha';

export default async function GramSabhaDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <GramSabhaDetailView meetingId={id} />;
}
