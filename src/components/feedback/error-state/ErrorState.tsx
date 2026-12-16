'use client';

import { Box, Heading, HStack, Stack, Text } from '@chakra-ui/react';
import { AlertCircle } from 'lucide-react';
import { AppButton } from '@/components/ui/button';
import { ICON_SIZES, ICON_STROKE_WIDTH } from '@/theme';
import type { ErrorStateProps } from './ErrorState.types';

export function ErrorState({
  title,
  description,
  retryLabel = 'Retry',
  onRetry,
  secondaryAction,
  icon,
}: ErrorStateProps) {
  return (
    <Box
      role="alert"
      bg="status.error.subtle"
      borderWidth="1px"
      borderColor="status.error.border"
      borderRadius="lg"
      p={{ base: 5, md: 8 }}
      textAlign="center"
    >
      <Stack align="center" gap={3} maxW="md" mx="auto">
        <Box color="status.error.fg" aria-hidden="true">
          {icon ?? <AlertCircle size={ICON_SIZES.xl} strokeWidth={ICON_STROKE_WIDTH} />}
        </Box>
        <Heading as="h3" textStyle="heading4" color="status.error.fg">
          {title}
        </Heading>
        <Text textStyle="bodySmall" color="status.error.fg">
          {description}
        </Text>
        {onRetry || secondaryAction ? (
          <HStack gap={3} pt={2} flexWrap="wrap" justify="center">
            {onRetry ? (
              <AppButton variant="danger" size="md" onClick={onRetry}>
                {retryLabel}
              </AppButton>
            ) : null}
            {secondaryAction}
          </HStack>
        ) : null}
      </Stack>
    </Box>
  );
}
