import type { ReactNode } from 'react';

export type BaseCardVariant = 'elevated' | 'outline' | 'subtle' | 'interactive';

export interface BaseCardProps {
  header?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
  variant?: BaseCardVariant;
  bordered?: boolean;
  shadow?: 'none' | 'xs' | 'sm' | 'md' | 'lg';
  size?: 'sm' | 'md' | 'lg';
  bg?: string;
  borderColor?: string;
  borderRadius?: string;
  boxShadow?: string;
}
