import { SarpanchGramSabhaMinutesView } from '@/features/sarpanch/components/SarpanchGramSabhaView';

export default async function SarpanchGramSabhaMinutesPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <SarpanchGramSabhaMinutesView id={id} />;
}
