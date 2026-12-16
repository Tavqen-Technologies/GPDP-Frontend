import type { SemanticStatusTone } from '@/theme';

export interface ProgressBarProps {
  value: number;
  min?: number;
  max?: number;
  label?: string;
  showPercentage?: boolean;
  size?: 'sm' | 'md' | 'lg';
  status?: SemanticStatusTone;
}
