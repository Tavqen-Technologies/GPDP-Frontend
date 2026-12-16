import type { ReactNode } from 'react';

export type TimelineStepStatus = 'completed' | 'current' | 'upcoming' | 'error';

export interface TimelineItem {
  id: string;
  title: string;
  description?: string;
  date?: string;
  time?: string;
  icon?: ReactNode;
  status: TimelineStepStatus;
}

export interface TimelineProps {
  items: readonly TimelineItem[];
}
