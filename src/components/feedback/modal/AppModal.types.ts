import type { ReactNode } from 'react';

export type AppModalSize = 'confirm' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'full';

export interface AppModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  icon?: ReactNode;
  headerBadge?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  size?: AppModalSize;
  loading?: boolean;
  showCloseButton?: boolean;
  closeOnInteractOutside?: boolean;
  closeOnEscape?: boolean;
  closeLabel?: string;
}
