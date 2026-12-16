'use client';

import { Center, Spinner, Stack, Text } from '@chakra-ui/react';
import { useTranslations } from 'next-intl';

export default function Loading() {
  const t = useTranslations('common');

  return (
    <Center minH="60vh" p={6} role="status" aria-live="polite">
      <Stack align="center" gap={3}>
        <Spinner size="lg" />
        <Text fontSize="sm" color="fg.muted">
          {t('loading')}
        </Text>
      </Stack>
    </Center>
  );
}
