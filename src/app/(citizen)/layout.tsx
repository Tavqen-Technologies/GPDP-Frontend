import type { ReactNode } from 'react';
import { CitizenLayout } from '@/components/layouts';

export default function CitizenGroupLayout({ children }: { children: ReactNode }) {
  return <CitizenLayout>{children}</CitizenLayout>;
}
