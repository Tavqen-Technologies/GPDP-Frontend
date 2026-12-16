import { SchemeDetailView } from '@/features/schemes';

export default async function SchemeDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <SchemeDetailView schemeId={id} />;
}
