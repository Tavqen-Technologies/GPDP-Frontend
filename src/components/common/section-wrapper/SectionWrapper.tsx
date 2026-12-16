'use client';

import { Box, Stack } from '@chakra-ui/react';
import type { ReactNode } from 'react';

export interface SectionWrapperProps {
  children: ReactNode;
  id?: string;
  ariaLabelledBy?: string;
}

export function SectionWrapper({ children, id, ariaLabelledBy }: SectionWrapperProps) {
  return (
    <Box as="section" id={id} aria-labelledby={ariaLabelledBy} py={{ base: 4, md: 6 }} width="full">
      {children}
    </Box>
  );
}

export interface ContentStackProps {
  children: ReactNode;
  gap?: number | { base?: number; md?: number };
}

export function ContentStack({ children, gap = { base: 6, md: 8 } }: ContentStackProps) {
  return (
    <Stack gap={gap} width="full">
      {children}
    </Stack>
  );
}
