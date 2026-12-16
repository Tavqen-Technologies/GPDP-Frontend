'use client';

import { Box, Button, Center, Heading, Stack, Text } from '@chakra-ui/react';
import { useTranslations } from 'next-intl';
import { useEffect } from 'react';

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  const tErrors = useTranslations('errors');
  const tCommon = useTranslations('common');

  useEffect(() => {
    console.error('Unhandled route error:', error);
  }, [error]);

  return (
    <Center minH="70vh" p={6}>
      <Box maxW="md" w="full" borderWidth="1px" borderRadius="md" p={6}>
        <Stack gap={4}>
          <Heading as="h1" size="lg">
            {tErrors('genericTitle')}
          </Heading>
          <Text color="fg.muted">{tErrors('genericDescription')}</Text>
          <Button onClick={reset} alignSelf="flex-start">
            {tCommon('retry')}
          </Button>
        </Stack>
      </Box>
    </Center>
  );
}
