import { notFound } from 'next/navigation';
import { DesignSystemPreview } from '@/components/common/design-system-preview';
import { environment } from '@/config/environment';

export default function DesignSystemPage() {
  if (process.env.NODE_ENV === 'production' || environment.isProduction) {
    notFound();
  }

  return <DesignSystemPreview />;
}
