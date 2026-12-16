'use client';

import { Box, Heading, HStack, Stack, Text } from '@chakra-ui/react';
import { CheckCircle2 } from 'lucide-react';
import type { ReactNode } from 'react';
import { ICON_SIZES, ICON_STROKE_WIDTH } from '@/theme';

export interface SuccessStateProps {
  title: string;
  description?: string;
  primaryAction?: ReactNode;
  secondaryAction?: ReactNode;
}

export function SuccessState({
  title,
  description,
  primaryAction,
  secondaryAction,
}: SuccessStateProps) {
  return (
    <Box
      role="status"
      aria-live="polite"
      bg="status.success.subtle"
      borderWidth="1px"
      borderColor="status.success.border"
      borderRadius="lg"
      p={{ base: 5, md: 8 }}
      textAlign="center"
    >
      <Stack align="center" gap={3} maxW="md" mx="auto">
        <Box color="status.success.fg" aria-hidden="true">
          <CheckCircle2 size={ICON_SIZES.xl} strokeWidth={ICON_STROKE_WIDTH} />
        </Box>
        <Heading as="h3" textStyle="heading4" color="status.success.fg">
          {title}
        </Heading>
        {description ? (
          <Text textStyle="bodySmall" color="status.success.fg">
            {description}
          </Text>
        ) : null}
        {primaryAction || secondaryAction ? (
          <HStack gap={3} pt={2} flexWrap="wrap" justify="center">
            {primaryAction}
            {secondaryAction}
          </HStack>
        ) : null}
      </Stack>
    </Box>
  );
}
