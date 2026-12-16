'use client';

import { Center, Spinner, Stack, Text } from '@chakra-ui/react';

export interface LoadingSpinnerProps {
  label?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export function LoadingSpinner({ label, size = 'md' }: LoadingSpinnerProps) {
  return (
    <Stack align="center" gap={2.5} role="status" aria-live="polite" aria-busy="true">
      <Spinner size={size} color="action.primary" />
      {label ? (
        <Text textStyle="bodySmall" color="fg.muted">
          {label}
        </Text>
      ) : null}
    </Stack>
  );
}

export interface PageLoaderProps {
  label?: string;
  minHeight?: string;
}

export function PageLoader({ label = 'Loading...', minHeight = '50vh' }: PageLoaderProps) {
  return (
    <Center minH={minHeight} p={6} width="full">
      <LoadingSpinner label={label} size="lg" />
    </Center>
  );
}
