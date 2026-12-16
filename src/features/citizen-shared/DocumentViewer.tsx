'use client';

import { Box, HStack, Stack, Text } from '@chakra-ui/react';
import { Download, ExternalLink, FileText } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { BaseCard } from '@/components/cards/base-card';
import { AppButton } from '@/components/ui/button';
import { ICON_SIZES, ICON_STROKE_WIDTH } from '@/theme';

export interface DocumentViewerProps {
  url: string;
  title: string;
  type: 'PDF' | 'IMAGE';
  fileName?: string;
}

export function DocumentViewer({ url, title, type, fileName }: DocumentViewerProps) {
  const tCommon = useTranslations('common');

  return (
    <BaseCard>
      <Stack gap="3">
        <HStack justifyContent="space-between" flexWrap="wrap" gap="2">
          <HStack gap="2">
            <FileText size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
            <Text textStyle="label" fontWeight="semibold">
              {fileName ?? title}
            </Text>
          </HStack>

          <HStack gap="2">
            <a href={url} download={fileName ?? true}>
              <AppButton
                size="sm"
                variant="outline"
                startIcon={<Download size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />}
              >
                {tCommon('download')}
              </AppButton>
            </a>
            <a href={url} target="_blank" rel="noopener noreferrer">
              <AppButton
                size="sm"
                variant="ghost"
                startIcon={<ExternalLink size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />}
              >
                PDF / New Tab
              </AppButton>
            </a>
          </HStack>
        </HStack>

        {type === 'IMAGE' ? (
          <Box borderRadius="md" overflow="hidden" borderWidth="1px" borderColor="border.default">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={url}
              alt={title}
              style={{ width: '100%', maxHeight: '420px', objectFit: 'contain' }}
            />
          </Box>
        ) : (
          <Box
            borderRadius="md"
            overflow="hidden"
            borderWidth="1px"
            borderColor="border.default"
            bg="bg.muted"
            h={{ base: '320px', md: '460px' }}
          >
            <iframe src={url} title={title} width="100%" height="100%" style={{ border: 'none' }} />
          </Box>
        )}
      </Stack>
    </BaseCard>
  );
}
