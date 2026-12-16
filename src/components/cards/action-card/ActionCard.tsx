'use client';

import { Box, Heading, HStack, Stack, Text } from '@chakra-ui/react';
import { AppButton } from '@/components/ui/button';
import type { ActionCardProps } from './ActionCard.types';

export function ActionCard({
  icon,
  title,
  description,
  primaryAction,
  secondaryAction,
}: ActionCardProps) {
  return (
    <Box layerStyle="cardDefault">
      <Stack gap={4}>
        <HStack align="flex-start" gap={3}>
          {icon ? (
            <Box
              p={2.5}
              borderRadius="md"
              bg="action.primary.subtle"
              color="action.primary"
              flexShrink={0}
              aria-hidden="true"
            >
              {icon}
            </Box>
          ) : null}
          <Stack gap={1}>
            <Heading as="h3" textStyle="heading4">
              {title}
            </Heading>
            {description ? (
              <Text textStyle="bodySmall" color="fg.muted">
                {description}
              </Text>
            ) : null}
          </Stack>
        </HStack>

        <HStack gap={3} flexWrap="wrap">
          <AppButton
            variant="primary"
            size="md"
            disabled={primaryAction.disabled}
            loading={primaryAction.loading}
            onClick={primaryAction.onClick}
          >
            {primaryAction.label}
          </AppButton>
          {secondaryAction ? (
            <AppButton
              variant="outline"
              size="md"
              disabled={secondaryAction.disabled}
              loading={secondaryAction.loading}
              onClick={secondaryAction.onClick}
            >
              {secondaryAction.label}
            </AppButton>
          ) : null}
        </HStack>
      </Stack>
    </Box>
  );
}
