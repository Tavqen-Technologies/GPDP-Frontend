import type { ReactNode } from 'react';

export interface ServiceCardProps {
  title: string;
  description?: string;
  icon: ReactNode;
  iconBg?: string;
  iconColor?: string;
  actionLabel?: string;
  href?: string;
  onAction?: () => void;
  badge?: ReactNode;
  disabled?: boolean;
  loading?: boolean;
}
