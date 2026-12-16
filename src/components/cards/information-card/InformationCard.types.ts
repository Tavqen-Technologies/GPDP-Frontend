import type { ReactNode } from 'react';

export interface InformationCardProps {
  title: string;
  description?: string;
  metadata?: readonly string[];
  icon?: ReactNode;
  status?: ReactNode;
  actions?: ReactNode;
}
