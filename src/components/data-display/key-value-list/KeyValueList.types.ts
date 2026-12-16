import type { ReactNode } from 'react';

export interface KeyValueItem {
  id?: string;
  label: string;
  value: ReactNode;
}

export interface KeyValueListProps {
  items: readonly KeyValueItem[];
  divided?: boolean;
}
