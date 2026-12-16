'use client';

import { Container } from '@chakra-ui/react';
import type { ReactNode } from 'react';

export interface ResponsiveContainerProps {
  children: ReactNode;
  size?: 'page' | 'content';
  py?: number | { base?: number; md?: number; lg?: number };
}

export function ResponsiveContainer({
  children,
  size = 'page',
  py = { base: 4, md: 6, lg: 8 },
}: ResponsiveContainerProps) {
  return (
    <Container
      maxW={size === 'page' ? 'containerPage' : 'containerContent'}
      px={{ base: 4, md: 6, lg: 8 }}
      py={py}
      mx="auto"
      width="full"
    >
      {children}
    </Container>
  );
}
