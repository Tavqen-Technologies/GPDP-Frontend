'use client';

import { Flex, Stack, Text } from '@chakra-ui/react';
import type { KeyValueListProps } from './KeyValueList.types';

export function KeyValueList({ items, divided = true }: KeyValueListProps) {
  return (
    <Stack as="dl" gap={0} divideY={divided ? '1px' : undefined} divideColor="border.default">
      {items.map((item, idx) => (
        <Flex
          key={item.id ?? `${idx}-${item.label}`}
          direction={{ base: 'column', sm: 'row' }}
          justify="space-between"
          align={{ base: 'flex-start', sm: 'center' }}
          gap={{ base: 0.5, sm: 4 }}
          py={2.5}
        >
          <Text as="dt" textStyle="bodySmall" color="fg.muted" fontWeight="medium">
            {item.label}
          </Text>
          <Text
            as="dd"
            textStyle="bodySmall"
            color="fg.default"
            fontWeight="semibold"
            textAlign={{ base: 'start', sm: 'end' }}
          >
            {item.value}
          </Text>
        </Flex>
      ))}
    </Stack>
  );
}
