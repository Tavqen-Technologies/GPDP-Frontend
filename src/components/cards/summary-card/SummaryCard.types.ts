import type { ReactNode } from 'react';
import type { KeyValueItem } from '@/components/data-display/key-value-list';

export interface SummaryCardProps {
  title: string;
  rows: readonly KeyValueItem[];
  status?: ReactNode;
  footerActions?: ReactNode;
}
