'use client';

import { Box, Flex, Heading, HStack, Stack, Text } from '@chakra-ui/react';
import type { ReactNode } from 'react';

export interface SectionHeaderProps {
  title: string;
  description?: string;
  icon?: ReactNode;
  action?: ReactNode;
}

export function SectionHeader({ title, description, icon, action }: SectionHeaderProps) {
  return (
    <Flex
      direction={{ base: 'column', sm: 'row' }}
      align={{ base: 'flex-start', sm: 'center' }}
      justify="space-between"
      gap={3}
      width="full"
    >
      <HStack align="flex-start" gap={2.5} minW={0}>
        {icon ? (
          <Box color="action.primary" mt={0.5} flexShrink={0} aria-hidden="true">
            {icon}
          </Box>
        ) : null}
        <Stack gap={0.5} minW={0}>
          <Heading as="h2" textStyle="heading3">
            {title}
          </Heading>
          {description ? (
            <Text textStyle="bodySmall" color="fg.muted">
              {description}
            </Text>
          ) : null}
        </Stack>
      </HStack>

      {action ? <Box flexShrink={0}>{action}</Box> : null}
    </Flex>
  );
}
