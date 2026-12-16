'use client';

import { Box, Button, Center, Heading, Stack, Text } from '@chakra-ui/react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';

export function NotFoundView() {
  const tErrors = useTranslations('errors');
  const tCommon = useTranslations('common');

  return (
    <Center minH="70vh" p={6}>
      <Box maxW="md" w="full" borderWidth="1px" borderRadius="md" p={6}>
        <Stack gap={4}>
          <Heading as="h1" size="lg">
            {tErrors('notFoundTitle')}
          </Heading>
          <Text color="fg.muted">{tErrors('notFoundDescription')}</Text>
          <Button asChild alignSelf="flex-start">
            <Link href="/">{tCommon('goHome')}</Link>
          </Button>
        </Stack>
      </Box>
    </Center>
  );
}
