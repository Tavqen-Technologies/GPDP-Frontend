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
    <Flex minH="100vh" direction="column" bg="bg.page" data-portal="citizen">
      <SkipToContent targetId="main-content" />

      <Box
        borderBottomWidth="1px"
        borderColor="#CBD8EF"
        style={{ background: 'linear-gradient(90deg, #E6F2FF 0%, #EEF0FF 55%, #F2EAFF 100%)' }}
        color="#27364D"
        py="1.5"
      >
        <ResponsiveContainer py={0}>
          <Flex alignItems="center" justifyContent="space-between" gap="2" flexWrap="wrap">
            <Text fontSize="xs" fontWeight="semibold" color="#27364D">
              {village.name[locale]} • {village.district[locale]}, {village.state[locale]}
            </Text>
            <Badge
              bg="#FFFFFF"
              color="#2855AB"
              borderWidth="1px"
              borderColor="#CBD8EF"
              variant="subtle"
              size="sm"
              borderRadius="full"
            >
              {tCommon('demoBadge')}
            </Badge>
          </Flex>
        </ResponsiveContainer>
      </Box>

      <Box as="header" bg="bg.surface" borderBottomWidth="1px" borderColor="border.default">
        <ResponsiveContainer py={{ base: 2, md: 3 }}>
          <Flex
            minH="52px"
            alignItems="center"
            justifyContent="space-between"
            gap="3"
            flexWrap="wrap"
          >
            <BrandMark title={tApp('name')} subtitle={tApp('tagline')} href={ROUTES.HOME} />
            <LanguageSwitcher size="sm" />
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

      <Box
        as="footer"
        borderTopWidth="1px"
        borderColor="#CBD8EF"
        style={{ background: 'linear-gradient(120deg, #E6F2FF 0%, #EEF0FF 50%, #F2EAFF 100%)' }}
        color="#475569"
        py="4"
      >
        <ResponsiveContainer py={0}>
          <Stack gap="1.5" textAlign="center" alignItems="center">
            <HStack gap="2" color="#27364D">
              <ShieldCheck
                size={ICON_SIZES.sm}
                strokeWidth={ICON_STROKE_WIDTH}
                color="#3768C9"
                aria-hidden="true"
              />
              <Text textStyle="caption" color="#27364D" fontWeight="semibold">
                {tCommon('help')} • {tCommon('privacy')} • {tApp('vendor')}
              </Text>
            </HStack>
            <Text textStyle="caption" color="#58677D" maxW="720px">
              {tNav('footerDisclaimer')}
            </Text>
          </Stack>
        </ResponsiveContainer>
      </Box>
    </Flex>
  );
}
