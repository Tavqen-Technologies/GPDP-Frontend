import { RoleRecordDetailView } from '@/features/portals';

export default async function ModuleDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <RoleRecordDetailView roleSlug="business" moduleSlug="public-profile" id={id} />;
}
