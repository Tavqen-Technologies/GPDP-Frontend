import { SarpanchGramSabhaAgendaView } from '@/features/sarpanch/components/SarpanchGramSabhaView';

export default async function SarpanchGramSabhaAgendaPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <SarpanchGramSabhaAgendaView id={id} />;
}
