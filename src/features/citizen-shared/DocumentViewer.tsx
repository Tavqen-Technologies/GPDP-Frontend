import { Box, HStack, Stack, Text } from '@chakra-ui/react';
import { LuDownload, LuExternalLink, LuFileText } from 'react-icons/lu';
import { useTranslations } from '@/i18n/I18nContext';
import { BaseCard } from '@/components/cards/base-card';
import { AppLinkButton } from '@/components/ui/button';
import { ICON_SIZES } from '@/theme';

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
            <LuFileText size={ICON_SIZES.sm} aria-hidden="true" />
            <Text textStyle="label" fontWeight="semibold">
              {fileName ?? title}
            </Text>
          </HStack>

          <HStack gap="2">
            <AppLinkButton
              href={url}
              external
              size="sm"
              variant="outline"
              startIcon={<LuDownload size={ICON_SIZES.sm} />}
            >
              {tCommon('download')}
            </AppLinkButton>
            <AppLinkButton
              href={url}
              external
              size="sm"
              variant="ghost"
              startIcon={<LuExternalLink size={ICON_SIZES.sm} />}
            >
              PDF / New Tab
            </AppLinkButton>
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
