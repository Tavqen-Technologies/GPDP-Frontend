import { QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { AppToaster } from '@/components/feedback/toast';
import { AccessibilitySync } from '@/components/ui/accessibility-sync';
import { Provider as ChakraUiProvider } from '@/components/ui/provider';
import { I18nProvider } from '@/i18n/I18nContext';
import { getQueryClient } from '@/lib/query-client';
import { MockProvider } from '@/mocks/MockProvider';
import { AuthProvider } from './AuthProvider';

interface AppProvidersProps {
  children: ReactNode;
}

export function AppProviders({ children }: AppProvidersProps) {
  const queryClient = getQueryClient();

  return (
    <MockProvider>
      <QueryClientProvider client={queryClient}>
        <I18nProvider>
          <AuthProvider>
            <ChakraUiProvider>
              <AccessibilitySync />
              {children}
              <AppToaster />
            </ChakraUiProvider>
          </AuthProvider>
        </I18nProvider>
      </QueryClientProvider>
    </MockProvider>
  );
}
