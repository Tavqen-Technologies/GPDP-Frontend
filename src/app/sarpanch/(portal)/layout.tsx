import type { ReactNode } from 'react';
import { SarpanchProtectedPage } from '@/features/sarpanch/components/SarpanchPageShell';

export default function SarpanchPortalLayout({ children }: { children: ReactNode }) {
  return <SarpanchProtectedPage>{children}</SarpanchProtectedPage>;
}
