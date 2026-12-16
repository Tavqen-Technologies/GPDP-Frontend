'use client';

import { SimpleGrid, type SimpleGridProps } from '@chakra-ui/react';
import type { ReactNode } from 'react';

export type ResponsiveGridPreset = 'services' | 'cards' | 'stats' | 'twoColumn';

const GRID_PRESET_COLUMNS: Record<ResponsiveGridPreset, SimpleGridProps['columns']> = {
  services: { base: 2, md: 3, lg: 4 },
  cards: { base: 1, md: 2, lg: 3 },
  stats: { base: 1, sm: 2, lg: 4 },
  twoColumn: { base: 1, md: 2 },
};

export interface ResponsiveGridProps {
  children: ReactNode;
  preset?: ResponsiveGridPreset;
  columns?: SimpleGridProps['columns'];
  gap?: SimpleGridProps['gap'];
}

export function ResponsiveGrid({
  children,
  preset = 'cards',
  columns,
  gap = { base: 4, md: 5 },
}: ResponsiveGridProps) {
  return (
    <SimpleGrid columns={columns ?? GRID_PRESET_COLUMNS[preset]} gap={gap} width="full">
      {children}
    </SimpleGrid>
  );
}
