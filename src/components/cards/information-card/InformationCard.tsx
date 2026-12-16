'use client';

import { Box, Flex, Heading, HStack, Stack, Text } from '@chakra-ui/react';
import type { InformationCardProps } from './InformationCard.types';

export function InformationCard({
  title,
  description,
  metadata,
  icon,
  status,
  actions,
}: InformationCardProps) {
  return (
    <Box layerStyle="cardDefault">
      <Stack gap={3}>
        <Flex align="flex-start" justify="space-between" gap={3} flexWrap="wrap">
          <HStack align="flex-start" gap={3} flex="1" minW={0}>
            {icon ? (
              <Box color="action.primary" mt={0.5} flexShrink={0} aria-hidden="true">
                {icon}
              </Box>
            ) : null}
            <Stack gap={1} minW={0}>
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
          {status ? <Box flexShrink={0}>{status}</Box> : null}
        </Flex>

        {metadata && metadata.length > 0 ? (
          <HStack gap={3} flexWrap="wrap">
            {metadata.map((item, idx) => (
              <Text key={`${idx}-${item}`} textStyle="caption" color="fg.subtle">
                {item}
              </Text>
            ))}
          </HStack>
        ) : null}

        {actions ? (
          <HStack gap={2} flexWrap="wrap" pt={1}>
            {actions}
          </HStack>
        ) : null}
      </Stack>
    </Box>
  );
}
