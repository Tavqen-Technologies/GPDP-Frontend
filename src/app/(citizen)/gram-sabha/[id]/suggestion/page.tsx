import { CitizenPageShell } from '@/features/citizen-shared';
import { GramSabhaSuggestionView } from '@/features/gram-sabha';

export default async function GramSabhaSuggestionPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <CitizenPageShell>
      <GramSabhaSuggestionView meetingId={id} />
    </CitizenPageShell>
  );
}
