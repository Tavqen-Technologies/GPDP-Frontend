'use client';

import { Box, type SystemStyleObject } from '@chakra-ui/react';
import type { ReactNode } from 'react';

export interface ResponsiveContainerProps {
  children: ReactNode;
  size?: 'page' | 'content' | 'narrow';
  py?: SystemStyleObject['py'];
}

export function ResponsiveContainer({ children, size = 'page', py = 0 }: ResponsiveContainerProps) {
  return (
    <Box
      width="100%"
      maxW={size === 'narrow' ? '920px' : '1920px'}
      mx="auto"
      px={{
        base: '16px',
        md: '24px',
        lg: '32px',
        xl: '44px',
        '2xl': '64px',
      }}
      py={py}
    >
      {children}
    </Box>
  );
}
