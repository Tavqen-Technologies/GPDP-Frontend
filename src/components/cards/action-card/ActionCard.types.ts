import type { ReactNode } from 'react';

export interface CardActionConfig {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  loading?: boolean;
}

export interface ActionCardProps {
  icon?: ReactNode;
  title: string;
  description?: string;
  primaryAction: CardActionConfig;
  secondaryAction?: CardActionConfig;
}
