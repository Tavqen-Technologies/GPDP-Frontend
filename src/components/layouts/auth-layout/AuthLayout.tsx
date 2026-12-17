'use client';

import { Badge, Box, Flex, HStack, Stack, Text } from '@chakra-ui/react';
import { ShieldCheck } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import type { ReactNode } from 'react';
import { LanguageSwitcher, SkipToContent } from '@/components/accessibility';
import { ResponsiveContainer } from '@/components/common/responsive-container';
import { APP_CONFIG } from '@/config/app.config';
import { ROUTES } from '@/config/routes.config';
import { AUTH_HEADER_GRADIENT_STYLE, ICON_SIZES, ICON_STROKE_WIDTH, JIVNARA_SHADOWS } from '@/theme';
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
    <Flex minH="100vh" direction="column" bg="#FFFFFF" style={AUTH_HEADER_GRADIENT_STYLE} data-portal="citizen">
      <SkipToContent targetId="main-content" />

      <Box
        borderBottomWidth="1px"
        borderColor="#D7E1EB"
        bg="#FFFFFFB8"
        color="#191D20"
        py="1.5"
      >
        <ResponsiveContainer py={0}>
          <Flex alignItems="center" justifyContent="space-between" gap="2" flexWrap="wrap">
            <Text fontSize="xs" fontWeight="semibold" color="#191D20">
              {village.name[locale]} • {village.district[locale]}, {village.state[locale]}
            </Text>
            <Badge
              bg="#FFFFFF"
              color="#075A95"
              borderWidth="1px"
              borderColor="#D7E1EB"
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
            bg="#FFFFFF"
            borderWidth="1px"
            borderColor="#E6EDF4"
            borderRadius="18px"
            boxShadow={JIVNARA_SHADOWS.cardAndKpi}
            p={{ base: 5, md: 7 }}
          >
            {children}
          </Box>
        </Box>
      </Flex>

      <Box
        as="footer"
        borderTopWidth="1px"
        borderColor="#E6EDF4"
        bg="#F6FAFD"
        color="#344553"
        py="4"
      >
        <ResponsiveContainer py={0}>
          <Stack gap="1.5" textAlign="center" alignItems="center">
            <HStack gap="2" color="#191D20">
              <ShieldCheck
                size={ICON_SIZES.sm}
                strokeWidth={ICON_STROKE_WIDTH}
                color="#075A95"
                aria-hidden="true"
              />
              <Text textStyle="caption" color="#191D20" fontWeight="semibold">
                {tCommon('help')} • {tCommon('privacy')} • {tApp('vendor')}
              </Text>
            </HStack>
            <Text textStyle="caption" color="#566779" maxW="720px">
              {tNav('footerDisclaimer')}
            </Text>
          </Stack>
        </ResponsiveContainer>
      </Box>
    </Flex>
  );
}
