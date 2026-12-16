import { LocalServiceDetailView } from '@/features/local-services';

export default async function LocalServiceDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <LocalServiceDetailView serviceId={id} />;
}
