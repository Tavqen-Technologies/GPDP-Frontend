import type { ReactNode } from 'react';

export type AppDrawerPlacement = 'start' | 'end' | 'bottom';

export interface AppDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  placement?: AppDrawerPlacement;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'full';
  children: ReactNode;
  footer?: ReactNode;
  closeLabel?: string;
  portalTheme?: 'citizen';
  finalFocusEl?: () => HTMLElement | null;
}
