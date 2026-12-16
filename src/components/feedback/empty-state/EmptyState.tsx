'use client';

import { Box, Heading, HStack, Stack, Text } from '@chakra-ui/react';
import { Inbox } from 'lucide-react';
import { AppButton } from '@/components/ui/button';
import { ICON_SIZES, ICON_STROKE_WIDTH } from '@/theme';
import type { EmptyStateProps } from './EmptyState.types';

export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
  secondaryAction,
}: EmptyStateProps) {
  return (
    <Box layerStyle="emptyStateContainer" textAlign="center">
      <Stack align="center" gap={3} maxW="md" mx="auto">
        <Box p={3} borderRadius="full" bg="bg.subtle" color="fg.muted" aria-hidden="true">
          {icon ?? <Inbox size={ICON_SIZES.xl} strokeWidth={ICON_STROKE_WIDTH} />}
        </Box>
        <Heading as="h3" textStyle="heading4">
          {title}
        </Heading>
        {description ? (
          <Text textStyle="bodySmall" color="fg.muted">
            {description}
          </Text>
        ) : null}
        {actionLabel || secondaryAction ? (
          <HStack gap={3} pt={2} flexWrap="wrap" justify="center">
            {actionLabel && onAction ? (
              <AppButton variant="primary" size="md" onClick={onAction}>
                {actionLabel}
              </AppButton>
            ) : null}
            {secondaryAction}
          </HStack>
        ) : null}
      </Stack>
    </Box>
  );
}
