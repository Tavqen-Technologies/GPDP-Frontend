import { CitizenPageShell } from '@/features/citizen-shared';
import { CitizenFeedbackView } from '@/features/feedback/components/CitizenFeedbackView';

export default function FeedbackPage() {
  return (
    <CitizenPageShell>
      <CitizenFeedbackView />
    </CitizenPageShell>
  );
}
