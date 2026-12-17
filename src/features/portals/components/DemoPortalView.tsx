'use client';

import { Badge, Box, Flex, Grid, HStack, Stack, Text } from '@chakra-ui/react';
import { ArrowRight, Lock, ShieldCheck, Users } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { FontSizeControl, LanguageSwitcher, SkipToContent } from '@/components/accessibility';
import { ResponsiveContainer } from '@/components/common/responsive-container';
import { BrandMark } from '@/components/layouts/shared/LayoutControls';
import { AppButton, AppLinkButton } from '@/components/ui/button';
import { environment } from '@/config/environment';
import { ROUTES } from '@/config/routes.config';
import { MOCK_ROLE_ACCOUNTS } from '@/mocks/data/mock-db';
import { useAuthStore } from '@/store';
import { ICON_STROKE_WIDTH } from '@/theme';
import type { AppLocale } from '@/types';
import { ALL_DEMO_ROLE_SUMMARIES } from '../role-metadata';
import { PortalAlertStrip } from './PortalPrimitives';

export function DemoPortalView() {
  const router = useRouter();
  const locale = useLocale() as AppLocale;
  const tApp = useTranslations('app');
  const mockLogin = useAuthStore((state) => state.mockLogin);
  const clearSession = useAuthStore((state) => state.clearSession);

  if (environment.isProduction) {
    return (
      <Flex minH="100vh" alignItems="center" justifyContent="center" bg="#F8FAFF" p="6">
        <Box maxW="440px" w="full" bg="#FFFFFF" p="6" borderRadius="16px" borderWidth="1px" borderColor="#E4EAF5">
          <Stack gap="4">
            <HStack gap="2" color="#B91C1C">
              <Lock size={20} />
              <Text fontWeight="700">
                {locale === 'hi' ? 'प्रोडक्शन मोड में डेमो पोर्टल बंद है' : 'Demo Switcher Disabled in Production'}
              </Text>
            </HStack>
            <AppLinkButton href={ROUTES.HOME} variant="primary">
              {locale === 'hi' ? 'नागरिक होमपेज पर जाएं' : 'Go to Citizen Homepage'}
            </AppLinkButton>
          </Stack>
        </Box>
      </Flex>
    );
  }

  return (
    <Box
      minH="100vh"
      data-portal="sarpanch"
      style={{
        background:
          'radial-gradient(ellipse at 10% 10%, #CDEFFF 0%, transparent 55%), radial-gradient(ellipse at 90% 12%, #EDE0FF 0%, transparent 55%), linear-gradient(120deg, #E2F2FF, #ECF0FF, #F6EFFF)',
      }}
    >
      <SkipToContent targetId="main-content" />

      <Box as="header" bg="#FFFFFF" borderBottomWidth="1px" borderColor="#E4EAF5">
        <ResponsiveContainer py={0}>
          <Flex minH="68px" alignItems="center" justifyContent="space-between" gap="3" flexWrap="wrap">
            <BrandMark
              title={tApp('name')}
              shortTitle={tApp('shortName')}
              subtitle={locale === 'hi' ? 'सभी 11 भूमिकाएं डेवलपमेंट पोर्टल' : 'All 11 Roles Development Switcher'}
              href={ROUTES.HOME}
              compact
            />
            <HStack gap="2.5">
              <FontSizeControl size="sm" />
              <LanguageSwitcher size="sm" showIcon={false} shortLabels />
              <AppLinkButton href={ROUTES.HOME} size="sm" variant="outline">
                {locale === 'hi' ? 'होमपेज' : 'Homepage'}
              </AppLinkButton>
            </HStack>
          </Flex>
        </ResponsiveContainer>
      </Box>

      <Box as="main" id="main-content">
        <ResponsiveContainer py={{ base: 6, md: 10 }}>
          <Stack gap="6">
            <PortalAlertStrip tone="info">
              {locale === 'hi'
                ? 'यह डेवलपमेंट-मात्र (DEV ONLY) भूमिका स्विचर है। प्रोडक्शन बिल्ड (NEXT_PUBLIC_APP_ENV=production) में यह स्वतः निष्क्रिय रहता है।'
                : 'Development-only Role Switcher across all 11 GPDP roles. Automatically disabled in production builds.'}
            </PortalAlertStrip>

            <Flex justifyContent="space-between" alignItems="center" flexWrap="wrap" gap="3">
              <Stack gap="1">
                <HStack gap="2">
                  <Users size={22} color="#2855AB" />
                  <Text as="h1" fontSize={{ base: '1.35rem', md: '1.75rem' }} fontWeight="700" color="#27364D">
                    {locale === 'hi' ? 'GPDP 11-भूमिका डिजिटल कार्यक्षेत्र चयन' : 'GPDP 11-Role Portal Hub (/demo)'}
                  </Text>
                </HStack>
                <Text fontSize="0.9375rem" color="#475569">
                  {locale === 'hi'
                    ? 'प्रत्येक भूमिका का अलग लॉगिन पृष्ठ खोलें या परीक्षण सत्र से सीधा डैशबोर्ड पर प्रवेश करें।'
                    : 'Open any role login route or quick-switch into its authenticated dashboard session.'}
                </Text>
              </Stack>
              <AppButton size="sm" variant="outline" onClick={() => clearSession()}>
                {locale === 'hi' ? 'सत्र साफ़ करें (Logged-out)' : 'Reset Session'}
              </AppButton>
            </Flex>

            <Grid templateColumns={{ base: '1fr', md: 'repeat(2, 1fr)', xl: 'repeat(3, 1fr)' }} gap="4">
              {ALL_DEMO_ROLE_SUMMARIES.map((item) => (
                <Box
                  key={item.role}
                  bg="#FFFFFF"
                  borderWidth="1px"
                  borderColor="#E4EAF5"
                  borderRadius="14px"
                  p="5"
                  boxShadow="0 2px 8px rgba(71, 102, 158, 0.05)"
                  display="flex"
                  flexDirection="column"
                  justifyContent="space-between"
                  gap="4"
                >
                  <Stack gap="2">
                    <HStack justifyContent="space-between" flexWrap="wrap" gap="2">
                      <Badge bg="#E3EDFF" color="#2855AB" borderRadius="full" px="2.5" py="0.5" fontWeight="700">
                        {item.role}
                      </Badge>
                      <ShieldCheck size={17} color="#3768C9" />
                    </HStack>
                    <Text fontSize="1.125rem" fontWeight="700" color="#27364D">
                      {locale === 'hi' ? item.titleHi : item.titleEn}
                    </Text>
                    <Text fontSize="0.875rem" color="#475569" lineHeight="1.5">
                      {locale === 'hi' ? item.subtitleHi : item.subtitleEn}
                    </Text>
                    <Text fontSize="0.75rem" color="#2855AB" fontWeight="600" bg="#F1F5FF" p="2" borderRadius="8px">
                      {locale === 'hi' ? item.credentialHintHi : item.credentialHintEn}
                    </Text>
                  </Stack>

                  <HStack gap="2.5" flexWrap="wrap">
                    <Box flex="1">
                      <AppButton
                        size="sm"
                        variant="primary"
                        fullWidth
                        onClick={() => {
                          const account = MOCK_ROLE_ACCOUNTS[item.role];
                          mockLogin({ user: account, role: item.role });
                          router.push(item.dashboardRoute);
                        }}
                      >
                        {locale === 'hi' ? 'त्वरित प्रवेश' : 'Quick Login'}
                        <ArrowRight size={14} strokeWidth={ICON_STROKE_WIDTH} />
                      </AppButton>
                    </Box>
                    <Link
                      href={item.loginRoute}
                      style={{
                        padding: '6px 12px',
                        borderRadius: '8px',
                        border: '1px solid #CBD8EF',
                        color: '#2855AB',
                        fontSize: '0.8125rem',
                        fontWeight: 600,
                        textDecoration: 'none',
                      }}
                    >
                      {locale === 'hi' ? 'लॉगिन पेज' : 'Login Page'}
                    </Link>
                  </HStack>
                </Box>
              ))}
            </Grid>
          </Stack>
        </ResponsiveContainer>
      </Box>
    </Box>
  );
}
