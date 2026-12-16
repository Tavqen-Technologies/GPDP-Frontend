'use client';

import { Box } from '@chakra-ui/react';
import { useTranslations } from 'next-intl';

export interface SkipToContentProps {
  targetId?: string;
  label?: string;
}

export function SkipToContent({
  targetId = 'main-content',
  label,
}: SkipToContentProps) {
  const t = useTranslations('accessibility');
  const resolvedLabel = label ?? t('skipToContent');

  return (
    <Box
      asChild
      position="fixed"
      top="-100px"
      left="3"
      zIndex="1600"
      px="4"
      py="2.5"
      borderRadius="md"
      bg="action.primary"
      color="fg.inverted"
      fontWeight="semibold"
      fontSize="sm"
      textDecoration="none"
      boxShadow="md"
      _focusVisible={{
        top: '3',
        outline: '2px solid',
        outlineColor: 'border.focus',
        outlineOffset: '2px',
      }}
    >
      <a href={`#${targetId}`}>{resolvedLabel}</a>
    </Box>
  );
}
