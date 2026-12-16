import type { ReactNode } from 'react';
import { AuthLayout } from '@/components/layouts';

export default function AuthGroupLayout({ children }: { children: ReactNode }) {
  return <AuthLayout>{children}</AuthLayout>;
}
