'use client';

import type { ReactNode } from 'react';
import { SarpanchLayout } from '@/components/layouts';
import { SarpanchRouteGuard } from './SarpanchRouteGuard';

export function SarpanchProtectedPage({ children }: { children: ReactNode }) {
  return (
    <SarpanchRouteGuard>
      <SarpanchLayout>{children}</SarpanchLayout>
    </SarpanchRouteGuard>
  );
}
