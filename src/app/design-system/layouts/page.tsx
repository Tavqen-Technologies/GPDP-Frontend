import { notFound } from 'next/navigation';
import { LayoutPreview } from '@/components/common/layout-preview';
import { environment } from '@/config/environment';

export default function DesignSystemLayoutsPage() {
  if (process.env.NODE_ENV === 'production' || environment.isProduction) {
    notFound();
  }

  return <LayoutPreview />;
}
