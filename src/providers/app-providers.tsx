'use client';

import { QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { AppToaster } from '@/components/feedback/toast';
import { AccessibilitySync } from '@/components/ui/accessibility-sync';
import { Provider as ChakraUiProvider } from '@/components/ui/provider';
import { getQueryClient } from '@/lib/query-client';
import { MockProvider } from '@/mocks/MockProvider';

interface AppProvidersProps {
  children: ReactNode;
}

export function AppProviders({ children }: AppProvidersProps) {
  const queryClient = getQueryClient();

  return (
    <MockProvider>
      <QueryClientProvider client={queryClient}>
        <ChakraUiProvider>
          <AccessibilitySync />
          {children}
          <AppToaster />
        </ChakraUiProvider>
      </QueryClientProvider>
    </MockProvider>
  );
}
