'use client';

import { Box, Heading, Stack, Text } from '@chakra-ui/react';
import { WifiOff } from 'lucide-react';
import { AppButton } from '@/components/ui/button';
import { ICON_SIZES, ICON_STROKE_WIDTH } from '@/theme';

export interface OfflineStateProps {
  title: string;
  description: string;
  retryLabel?: string;
  onRetry?: () => void;
}

export function OfflineState({
  title,
  description,
  retryLabel = 'Retry',
  onRetry,
}: OfflineStateProps) {
  return (
    <Box
      role="status"
      aria-live="polite"
      bg="status.warning.subtle"
      borderWidth="1px"
      borderColor="status.warning.border"
      borderRadius="lg"
      p={{ base: 5, md: 8 }}
      textAlign="center"
    >
      <Stack align="center" gap={3} maxW="md" mx="auto">
        <Box color="status.warning.fg" aria-hidden="true">
          <WifiOff size={ICON_SIZES.xl} strokeWidth={ICON_STROKE_WIDTH} />
        </Box>
        <Heading as="h3" textStyle="heading4" color="status.warning.fg">
          {title}
        </Heading>
        <Text textStyle="bodySmall" color="status.warning.fg">
          {description}
        </Text>
        {onRetry ? (
          <AppButton variant="outline" size="md" onClick={onRetry}>
            {retryLabel}
          </AppButton>
        ) : null}
      </Stack>
    </Box>
  );
}
