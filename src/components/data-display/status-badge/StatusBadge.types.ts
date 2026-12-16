import type { ReactNode } from 'react';
import type { SemanticStatusTone } from '@/theme';

export type StatusBadgeSize = 'sm' | 'md' | 'lg';

export interface StatusBadgeProps {
  variant?: SemanticStatusTone;
  label: string;
  icon?: ReactNode;
  showDot?: boolean;
  size?: StatusBadgeSize;
}
