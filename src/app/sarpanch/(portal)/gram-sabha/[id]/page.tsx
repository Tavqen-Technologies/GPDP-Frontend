import { SarpanchGramSabhaDetailView } from '@/features/sarpanch/components/SarpanchGramSabhaView';

export default async function SarpanchGramSabhaDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <SarpanchGramSabhaDetailView id={id} />;
}
