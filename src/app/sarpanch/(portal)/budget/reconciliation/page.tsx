import { SarpanchBudgetReconciliationView } from '@/features/sarpanch/components/SarpanchBudgetView';

export default async function SarpanchBudgetReconciliationPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>;
}) {
  const { id } = await searchParams;
  return <SarpanchBudgetReconciliationView initialId={id ?? 'WB-04'} />;
}
