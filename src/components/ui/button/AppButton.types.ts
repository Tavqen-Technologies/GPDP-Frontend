import type { ButtonHTMLAttributes, ReactNode } from 'react';

export type AppButtonVariant =
  'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'success' | 'link';

export type AppButtonSize = 'sm' | 'md' | 'lg' | 'xl';

export interface AppButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'color'> {
  variant?: AppButtonVariant;
  size?: AppButtonSize;
  loading?: boolean;
  loadingText?: string;
  startIcon?: ReactNode;
  endIcon?: ReactNode;
  fullWidth?: boolean;
  bg?: string;
  color?: string;
  borderColor?: string;
  _hover?: {
    bg?: string;
    color?: string;
    borderColor?: string;
  };
  children?: ReactNode;
}
