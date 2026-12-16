import type { ButtonHTMLAttributes, ReactNode } from 'react';
import type { AppButtonSize, AppButtonVariant } from '../button';

export interface AppIconButtonProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'children' | 'aria-label' | 'color'
> {
  'aria-label': string;
  icon: ReactNode;
  variant?: AppButtonVariant;
  size?: AppButtonSize;
  loading?: boolean;
}
