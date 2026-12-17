'use client';

import type { ReactNode } from 'react';
import { BackButton, type BackButtonProps } from '@/components/navigation/back-button';
import { Breadcrumb, type BreadcrumbItem } from '@/components/navigation/breadcrumb';
import { Box, Flex, Heading, Stack, Text } from '@chakra-ui/react';
import { HEADER_GRADIENT_STYLE, JIVNARA_SHADOWS } from '@/theme';

export interface PageHeaderProps {
  title: string;
  description?: string;
  breadcrumb?: readonly BreadcrumbItem[];
  backButton?: BackButtonProps;
  actions?: ReactNode;
}

export function PageHeader({
  title,
  description,
  breadcrumb,
  backButton,
  actions,
}: PageHeaderProps) {
  return (
    <Box
      borderRadius="18px"
      borderWidth="1px"
      borderColor="#E6EDF4"
      p={{ base: '4', md: '5' }}
      boxShadow={JIVNARA_SHADOWS.cardAndKpi}
      style={HEADER_GRADIENT_STYLE}
      width="full"
    >
      <Stack gap={3} width="full">
        {breadcrumb && breadcrumb.length > 0 ? <Breadcrumb items={breadcrumb} /> : null}
        {backButton ? (
          <Box alignSelf="flex-start">
            <BackButton {...backButton} />
          </Box>
        ) : null}

        <Flex
          direction={{ base: 'column', md: 'row' }}
          align={{ base: 'flex-start', md: 'center' }}
          justify="space-between"
          gap={4}
        >
          <Stack gap={1} minW={0}>
            <Heading
              as="h1"
              fontSize={{ base: '1.625rem', md: '2rem' }}
              fontWeight="700"
              lineHeight="1.35"
              color="#191D20"
            >
              {title}
            </Heading>
            {description ? (
              <Text fontSize="1rem" color="#344553" lineHeight="1.55">
                {description}
              </Text>
            ) : null}
          </Stack>

          {actions ? (
            <Flex gap={3} flexWrap="wrap" flexShrink={0}>
              {actions}
            </Flex>
          ) : null}
        </Flex>
      </Stack>
    </Box>
  );
}
