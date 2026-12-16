import { notFound } from 'next/navigation';
import { ComponentShowcase } from '@/components/common/component-showcase';
import { environment } from '@/config/environment';

export default function DesignSystemComponentsPage() {
  if (process.env.NODE_ENV === 'production' || environment.isProduction) {
    notFound();
  }

  return <ComponentShowcase />;
}
