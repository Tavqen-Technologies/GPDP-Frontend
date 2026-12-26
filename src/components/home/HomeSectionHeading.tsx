import { Box, Flex, Heading, HStack, Stack, Text } from '@chakra-ui/react';
import type { ReactNode } from 'react';

export interface HomeSectionHeadingProps {
  title: string;
  description?: string;
  icon?: ReactNode;
  action?: ReactNode;
  showTricolor?: boolean;
}


/**
 * Home Page section heading with Navy Blue (#12365B) typography and subtle
 * Indian tricolor decorative accent bar beneath the title.
 */
export function HomeSectionHeading({
  title,
  description,
  icon,
  action,
  showTricolor = true,
}: HomeSectionHeadingProps) {
  return (
    <Flex
      direction={{ base: 'column', sm: 'row' }}
      align={{ base: 'flex-start', sm: 'flex-end' }}
      justify="space-between"
      gap={3}
      w="full"
    >
      <Stack gap={1.5} minW={0}>
        <HStack align="center" gap={2.5} minW={0}>
          {icon ? (
            <Flex
              w="32px"
              h="32px"
              borderRadius="8px"
              bg="#EAF2F8"
              color="#12365B"
              alignItems="center"
              justifyContent="center"
              flexShrink={0}
              aria-hidden="true"
            >
              {icon}
            </Flex>
          ) : null}
          <Heading
            as="h2"
            fontSize={{ base: '1.125rem', md: '1.3125rem' }}
            fontWeight="700"
            color="#12365B"
            lineHeight="1.3"
            letterSpacing="-0.01em"
          >
            {title}
          </Heading>
        </HStack>

        {showTricolor ? (
          <HStack gap="0" h="3px" w="60px" borderRadius="full" overflow="hidden" aria-hidden="true">
            <Box flex="1" h="full" bg="#E87919" />
            <Box flex="1" h="full" bg="#FFFFFF" borderY="0.5px solid #E2E8F0" />
            <Box flex="1" h="full" bg="#27833B" />
          </HStack>
        ) : null}

        {description ? (
          <Text fontSize="0.875rem" color="#667085" lineHeight="1.5">
            {description}
          </Text>
        ) : null}
      </Stack>

      {action ? <Box flexShrink={0}>{action}</Box> : null}
    </Flex>
  );
}
