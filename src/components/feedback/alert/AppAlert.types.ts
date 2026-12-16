import type { ReactNode } from 'react';
import type { SemanticStatusTone } from '@/theme';

export interface AppAlertProps {
  status?: SemanticStatusTone;
  title?: string;
  description: string;
  action?: ReactNode;
  onClose?: () => void;
  closeLabel?: string;
}
