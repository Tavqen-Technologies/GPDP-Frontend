'use client';

import { VisuallyHidden as ChakraVisuallyHidden } from '@chakra-ui/react';
import type { ReactNode } from 'react';

export interface VisuallyHiddenProps {
  children: ReactNode;
}

export function VisuallyHidden({ children }: VisuallyHiddenProps) {
  return <ChakraVisuallyHidden>{children}</ChakraVisuallyHidden>;
}
