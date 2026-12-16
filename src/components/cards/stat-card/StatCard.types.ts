import type { ReactNode } from 'react';

export type StatTrend = 'up' | 'down' | 'neutral';

export interface StatCardProps {
  title: string;
  value: string | number;
  icon?: ReactNode;
  supportingText?: string;
  trend?: StatTrend;
  percentage?: string;
  loading?: boolean;
}
