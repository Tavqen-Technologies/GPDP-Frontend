'use client';

import { Box, Flex, Heading, HStack, Stack } from '@chakra-ui/react';
import { KeyValueList } from '@/components/data-display/key-value-list';
import type { SummaryCardProps } from './SummaryCard.types';

export function SummaryCard({ title, rows, status, footerActions }: SummaryCardProps) {
  return (
    <Box layerStyle="cardDefault">
      <Stack gap={4}>
        <Flex align="center" justify="space-between" gap={3} flexWrap="wrap">
          <Heading as="h3" textStyle="heading4">
            {title}
          </Heading>
          {status ? <Box flexShrink={0}>{status}</Box> : null}
        </Flex>

        <KeyValueList items={rows} />

        {footerActions ? (
          <HStack gap={3} flexWrap="wrap" pt={1}>
            {footerActions}
          </HStack>
        ) : null}
      </Stack>
    </Box>
  );
}
