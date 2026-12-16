'use client';

import { Badge, Box, Flex, HStack, Stack, Text } from '@chakra-ui/react';
import { ShieldCheck } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import type { ReactNode } from 'react';
import { LanguageSwitcher, SkipToContent } from '@/components/accessibility';
import { ResponsiveContainer } from '@/components/common/responsive-container';
import { APP_CONFIG } from '@/config/app.config';
import { ROUTES } from '@/config/routes.config';
import { ICON_SIZES, ICON_STROKE_WIDTH } from '@/theme';
import type { AppLocale } from '@/types';
import { BrandMark } from '../shared/LayoutControls';

export interface AuthLayoutProps {
  children: ReactNode;
  title?: string;
  subtitle?: string;
}

export function AuthLayout({ children, title, subtitle }: AuthLayoutProps) {
  const locale = useLocale() as AppLocale;
  const tApp = useTranslations('app');
  const tCommon = useTranslations('common');
  const tNav = useTranslations('navigation');
  const village = APP_CONFIG.activeVillage;

  return (
    <Flex minH="100vh" direction="column" bg="bg.page">
      <SkipToContent targetId="main-content" />

      <Box as="header" bg="bg.surface" borderBottomWidth="1px" borderColor="border.default">
        <ResponsiveContainer>
          <Flex
            minH="64px"
            py="2.5"
            alignItems="center"
            justifyContent="space-between"
            gap="3"
            flexWrap="wrap"
          >
            <BrandMark
              title={tApp('name')}
              subtitle={`${village.name[locale]} • ${village.district[locale]}`}
              href={ROUTES.HOME}
            />
            <HStack gap="2" flexWrap="wrap">
              <Badge bg="action.primary.subtle" color="action.primary" variant="subtle" size="sm">
                {tCommon('demoBadge')}
              </Badge>
              <LanguageSwitcher size="sm" />
            </HStack>
          </Flex>
        </ResponsiveContainer>
      </Box>

      <Flex
        as="main"
        id="main-content"
        tabIndex={-1}
        flex="1"
        alignItems="center"
        justifyContent="center"
        py={{ base: 6, md: 10 }}
        px={{ base: 4, md: 6 }}
      >
        <Box w="full" maxW="520px">
          {title || subtitle ? (
            <Stack gap="1" mb="5" textAlign="center">
              {title ? (
                <Text as="h1" textStyle="heading2">
                  {title}
                </Text>
              ) : null}
              {subtitle ? (
                <Text textStyle="bodyMedium" color="fg.muted">
                  {subtitle}
                </Text>
              ) : null}
            </Stack>
          ) : null}

          <Box
            bg="bg.surface"
            borderWidth="1px"
            borderColor="border.default"
            borderRadius="xl"
            boxShadow="sm"
            p={{ base: 5, md: 7 }}
          >
            {children}
          </Box>
        </Box>
      </Flex>

      <Box as="footer" bg="bg.surface" borderTopWidth="1px" borderColor="border.default" py="4">
        <ResponsiveContainer>
          <Stack gap="2" textAlign="center" alignItems="center">
            <HStack gap="2" color="fg.muted">
              <ShieldCheck
                size={ICON_SIZES.sm}
                strokeWidth={ICON_STROKE_WIDTH}
                aria-hidden="true"
              />
              <Text textStyle="caption">
                {tCommon('help')} • {tCommon('privacy')} • {tApp('vendor')}
              </Text>
            </HStack>
            <Text textStyle="caption" color="fg.subtle" maxW="720px">
              {tNav('footerDisclaimer')}
            </Text>
          </Stack>
        </ResponsiveContainer>
      </Box>
    </Flex>
  );
}
