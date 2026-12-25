import { ResetPasswordView } from '@/features/auth';

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ identifier?: string }>;
}) {
  const params = await searchParams;
  return <ResetPasswordView initialIdentifier={params.identifier ?? ''} />;
}
