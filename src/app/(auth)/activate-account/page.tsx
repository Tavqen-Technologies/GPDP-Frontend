import { ActivateAccountView } from '@/features/auth';

export default async function ActivateAccountPage({
  searchParams,
}: {
  searchParams: Promise<{ loginId?: string }>;
}) {
  const params = await searchParams;
  return <ActivateAccountView initialLoginId={params.loginId ?? ''} />;
}
