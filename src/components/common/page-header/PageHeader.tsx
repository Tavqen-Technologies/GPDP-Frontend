'use client';

import type { ReactNode } from 'react';
import { BackButton, type BackButtonProps } from '@/components/navigation/back-button';
import { Breadcrumb, type BreadcrumbItem } from '@/components/navigation/breadcrumb';
import { Box, Flex, Heading, Stack, Text } from '@chakra-ui/react';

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
            fontSize={{ base: '1.625rem', md: '1.875rem' }}
            fontWeight="bold"
            lineHeight="1.45"
            pt="2px"
            color="fg.default"
          >
            {title}
          </Heading>
          {description ? (
            <Text textStyle="bodyMedium" color="fg.muted">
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
  );
}
