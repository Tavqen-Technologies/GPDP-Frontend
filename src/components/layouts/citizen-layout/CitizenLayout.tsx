'use client';

import { Box, chakra, Flex, HStack, SimpleGrid, Stack, Text } from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import { Award, FileWarning, Home, Megaphone, Menu as MenuIcon, Phone } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { type ReactNode, useState } from 'react';
import {
  FontSizeControl,
  LanguageSwitcher,
  ReadAloudButton,
  SkipToContent,
} from '@/components/accessibility';
import { ResponsiveContainer } from '@/components/common/responsive-container';
import { ConfirmDialog } from '@/components/feedback/confirm-dialog';
import { AppDrawer } from '@/components/feedback/drawer';
import { AppIconButton } from '@/components/ui/icon-button';
import { APP_CONFIG } from '@/config/app.config';
import { isNavItemActive } from '@/config/navigation.config';
import { ROUTES } from '@/config/routes.config';
import { QUERY_KEYS } from '@/lib/query-keys';
import { useMocksReady } from '@/mocks/MockProvider';
import { API_ENDPOINTS } from '@/services/api/endpoints';
import { apiGet } from '@/services/api/request';
import type { PaginatedResponse } from '@/services/api/types';
import { useAuthStore, useUiStore } from '@/store';
import { ICON_SIZES, ICON_STROKE_WIDTH } from '@/theme';
import { type AppLocale, type Notification, USER_ROLES } from '@/types';
import { getAllowedNavigation } from '@/utils/permissions';
import {
  BrandMark,
  NavItemRow,
  NotificationBellButton,
  ProfileMenu,
} from '../shared/LayoutControls';

export interface CitizenLayoutProps {
  children: ReactNode;
  unreadNotifications?: number;
  onLogout?: () => void;
}

export function CitizenLayout({ children, unreadNotifications, onLogout }: CitizenLayoutProps) {
  const pathname = usePathname();
  const router = useRouter();
  const locale = useLocale() as AppLocale;
  const t = useTranslations();
  const tApp = useTranslations('app');
  const tAuth = useTranslations('auth');
  const tCommon = useTranslations('common');
  const tNav = useTranslations('navigation');

  const user = useAuthStore((state) => state.user);
  const authStatus = useAuthStore((state) => state.status);
  const logout = useAuthStore((state) => state.logout);
  const isMobileNavOpen = useUiStore((state) => state.isMobileNavOpen);
  const setMobileNavOpen = useUiStore((state) => state.setMobileNavOpen);
  const mocksReady = useMocksReady();

  const [logoutOpen, setLogoutOpen] = useState(false);

  const notificationSummaryQuery = useQuery({
    queryKey: QUERY_KEYS.userScoped.notifications(user?.id ?? 'anonymous', { page: 1, limit: 1 }),
    queryFn: () =>
      apiGet<PaginatedResponse<Notification> & { unreadCount: number }>(
        API_ENDPOINTS.NOTIFICATIONS.LIST,
        {
          params: { page: 1, limit: 1 },
          headers: user?.id ? { 'x-mock-user-id': user.id } : undefined,
        },
      ),
    enabled:
      mocksReady &&
      authStatus === 'authenticated' &&
      Boolean(user?.id) &&
      unreadNotifications === undefined,
  });

  const resolvedUnreadCount =
    unreadNotifications ?? notificationSummaryQuery.data?.data.unreadCount ?? 0;

  const village = APP_CONFIG.activeVillage;
  const allCitizenNav = getAllowedNavigation(USER_ROLES.CITIZEN);
  const primaryNav = allCitizenNav.filter((item) => item.primaryNav);

  const handleConfirmLogout = () => {
    logout();
    if (onLogout) {
      onLogout();
      return;
    }
    router.push(ROUTES.HOME);
  };

  return (
    <Flex minH="100vh" direction="column" bg="bg.page" pb={{ base: '68px', lg: '0' }}>
      <SkipToContent targetId="main-content" />

      {/* Section 01: Top Accessibility Header (Stitch Green Utility Bar) */}
      <Box
        display={{ base: 'none', md: 'block' }}
        bg="action.primary"
        color="action.primary.fg"
        borderBottomWidth="1px"
        borderColor="border.default"
      >
        <ResponsiveContainer>
          <Flex minH="44px" alignItems="center" justifyContent="space-between" gap="3" py="1.5">
            <HStack gap="2" flexWrap="wrap">
              <Text textStyle="caption" fontWeight="semibold" color="action.primary.fg">
                {village.name[locale]}
              </Text>
              <Text textStyle="caption" color="primary.100" aria-hidden="true">
                •
              </Text>
              <Text textStyle="caption" color="primary.100">
                {village.district[locale]}, {village.state[locale]}
              </Text>
            </HStack>

            <HStack gap="2" flexWrap="wrap">
              <FontSizeControl size="sm" />
              <ReadAloudButton targetId="main-content" size="sm" />
              <LanguageSwitcher size="sm" />
            </HStack>
          </Flex>
        </ResponsiveContainer>
      </Box>

      {/* Section 02: Main Navigation */}
      <Box
        as="header"
        bg="bg.surface"
        borderBottomWidth="1px"
        borderColor="border.default"
        position="sticky"
        top="0"
        zIndex="sticky"
      >
        <ResponsiveContainer>
          <Flex
            display={{ base: 'none', lg: 'flex' }}
            minH="72px"
            alignItems="center"
            justifyContent="space-between"
            gap="4"
            py="2"
          >
            <BrandMark title={tApp('name')} subtitle={tApp('tagline')} href={ROUTES.CITIZEN.ROOT} />

            <HStack as="nav" aria-label={tNav('menu')} gap="1.5" flexWrap="wrap">
              {primaryNav.map((item) => {
                const label = t(item.labelKey);
                const active = isNavItemActive(pathname, item.href);

                return (
                  <Box
                    key={item.id}
                    asChild
                    display="inline-flex"
                    alignItems="center"
                    minH="10"
                    px="3"
                    py="1.5"
                    borderRadius="md"
                    borderWidth="1px"
                    borderColor={active ? 'primary.200' : 'transparent'}
                    textDecoration="none"
                    fontSize="0.9375rem"
                    fontWeight={active ? 'semibold' : 'medium'}
                    bg={active ? 'primary.50' : 'transparent'}
                    color={active ? 'action.primary' : 'fg.default'}
                    transition="all 150ms ease"
                    _hover={{ bg: active ? 'primary.50' : 'bg.subtle', color: 'action.primary' }}
                    aria-current={active ? 'page' : undefined}
                  >
                    <Link href={item.href}>{label}</Link>
                  </Box>
                );
              })}
            </HStack>

            <HStack gap="2" flexShrink={0}>
              {user ? (
                <NotificationBellButton
                  unreadCount={resolvedUnreadCount}
                  href={ROUTES.CITIZEN.NOTIFICATIONS}
                />
              ) : null}
              <ProfileMenu
                userName={user?.fullName}
                roleLabel={user ? t('citizen.portalTitle') : undefined}
                signInHref={ROUTES.AUTH.LOGIN}
                onOpenProfile={() => router.push(ROUTES.CITIZEN.PROFILE)}
                onOpenPreferences={() => router.push(ROUTES.CITIZEN.PREFERENCES)}
                onRequestLogout={() => setLogoutOpen(true)}
              />
            </HStack>
          </Flex>

          {/* Mobile & Tablet Header */}
          <Flex
            display={{ base: 'flex', lg: 'none' }}
            minH="60px"
            alignItems="center"
            justifyContent="space-between"
            gap="2"
            py="2"
          >
            <HStack gap="2" minW="0">
              <AppIconButton
                aria-label={tNav('openMenu')}
                variant="outline"
                size="sm"
                onClick={() => setMobileNavOpen(true)}
                icon={<MenuIcon size={ICON_SIZES.md} strokeWidth={ICON_STROKE_WIDTH} />}
              />
              <BrandMark title={village.name[locale]} href={ROUTES.CITIZEN.ROOT} compact />
            </HStack>

            <HStack gap="1.5" flexShrink={0}>
              <Box display={{ base: 'block', md: 'none' }}>
                <LanguageSwitcher size="sm" showIcon={false} />
              </Box>
              {user ? (
                <NotificationBellButton
                  unreadCount={resolvedUnreadCount}
                  href={ROUTES.CITIZEN.NOTIFICATIONS}
                />
              ) : null}
              <ProfileMenu
                userName={user?.fullName}
                signInHref={ROUTES.AUTH.LOGIN}
                onOpenProfile={() => router.push(ROUTES.CITIZEN.PROFILE)}
                onOpenPreferences={() => router.push(ROUTES.CITIZEN.PREFERENCES)}
                onRequestLogout={() => setLogoutOpen(true)}
              />
            </HStack>
          </Flex>
        </ResponsiveContainer>
      </Box>

      {/* Main Content */}
      <Box as="main" id="main-content" tabIndex={-1} flex="1" py={{ base: 4, md: 6 }}>
        {children}
      </Box>

      {/* Footer */}
      <Box
        as="footer"
        bg="bg.surface"
        borderTopWidth="1px"
        borderColor="border.default"
        py={{ base: 6, md: 8 }}
        className="no-print"
      >
        <ResponsiveContainer py={{ base: 2, md: 3 }}>
          <Stack gap="6">
            <SimpleGrid columns={{ base: 1, sm: 2, lg: 4 }} gap="6">
              <Stack gap="2">
                <Text textStyle="heading4">{village.name[locale]}</Text>
                <Text textStyle="bodySmall" color="fg.muted">
                  {village.district[locale]}, {village.state[locale]}
                </Text>
                <Text textStyle="caption" color="fg.subtle">
                  {APP_CONFIG.description[locale]}
                </Text>
              </Stack>

              <Stack gap="2">
                <Text textStyle="label" fontWeight="semibold">
                  {tNav('importantLinks')}
                </Text>
                <Stack gap="1.5">
                  <Box asChild textStyle="bodySmall">
                    <Link href={ROUTES.CITIZEN.ROOT}>{tNav('home')}</Link>
                  </Box>
                  <Box asChild textStyle="bodySmall">
                    <Link href={ROUTES.CITIZEN.NOTICES}>{tNav('notices')}</Link>
                  </Box>
                  <Box asChild textStyle="bodySmall">
                    <Link href={ROUTES.CITIZEN.GRAM_SABHA}>{tNav('gramSabha')}</Link>
                  </Box>
                  <Box asChild textStyle="bodySmall">
                    <Link href={ROUTES.CITIZEN.SCHEMES}>{tNav('schemes')}</Link>
                  </Box>
                </Stack>
              </Stack>

              <Stack gap="2">
                <Text textStyle="label" fontWeight="semibold">
                  {tNav('otherServices')}
                </Text>
                <Stack gap="1.5">
                  <Box asChild textStyle="bodySmall">
                    <Link href={ROUTES.CITIZEN.COMPLAINTS}>{tNav('complaints')}</Link>
                  </Box>
                  <Box asChild textStyle="bodySmall">
                    <Link href={ROUTES.CITIZEN.PROJECTS}>{tNav('projects')}</Link>
                  </Box>
                  <Box asChild textStyle="bodySmall">
                    <Link href={ROUTES.CITIZEN.LOCAL_SERVICES}>{tNav('localServices')}</Link>
                  </Box>
                  <Box asChild textStyle="bodySmall">
                    <Link href={ROUTES.CITIZEN.VILLAGE_PROFILE}>{tNav('villageProfile')}</Link>
                  </Box>
                </Stack>
              </Stack>

              <Stack
                gap="2.5"
                p="4"
                borderRadius="lg"
                bg="bg.subtle"
                borderWidth="1px"
                borderColor="border.default"
              >
                <Text textStyle="label" fontWeight="semibold">
                  {tNav('emergencyHelplines')}
                </Text>
                <Stack gap="2">
                  {APP_CONFIG.emergencyContacts.map((contact) => (
                    <HStack key={contact.id} gap="2" justifyContent="space-between">
                      <HStack gap="1.5" color="fg.muted">
                        <Phone
                          size={ICON_SIZES.sm}
                          strokeWidth={ICON_STROKE_WIDTH}
                          aria-hidden="true"
                        />
                        <Text textStyle="bodySmall">{contact.label[locale]}</Text>
                      </HStack>
                      <Text textStyle="label" fontWeight="bold" color="action.primary">
                        {contact.number}
                      </Text>
                    </HStack>
                  ))}
                </Stack>
              </Stack>
            </SimpleGrid>

            <Box pt="4" borderTopWidth="1px" borderColor="border.default">
              <Text textStyle="caption" color="fg.subtle">
                {tNav('footerDisclaimer')}
              </Text>
            </Box>
          </Stack>
        </ResponsiveContainer>
      </Box>

      {/* Mobile Bottom Navigation */}
      <Flex
        as="nav"
        aria-label={tNav('menu')}
        display={{ base: 'flex', lg: 'none' }}
        position="fixed"
        bottom="0"
        insetInline="0"
        minH="64px"
        bg="bg.surface"
        borderTopWidth="1px"
        borderColor="border.default"
        boxShadow="sm"
        px="1"
        py="1"
        alignItems="center"
        justifyContent="space-around"
        zIndex="sticky"
        className="no-print"
      >
        <Box
          asChild
          display="flex"
          flexDirection="column"
          alignItems="center"
          justifyContent="center"
          gap="0.5"
          minH="12"
          px="2"
          py="1"
          borderRadius="md"
          textDecoration="none"
          color={isNavItemActive(pathname, ROUTES.CITIZEN.ROOT) ? 'action.primary' : 'fg.default'}
        >
          <Link href={ROUTES.CITIZEN.ROOT}>
            <Home size={18} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
            <Text fontSize="xs" fontWeight="semibold">
              {tNav('home')}
            </Text>
          </Link>
        </Box>
        <Box
          asChild
          display="flex"
          flexDirection="column"
          alignItems="center"
          justifyContent="center"
          gap="0.5"
          minH="12"
          px="2"
          py="1"
          borderRadius="md"
          textDecoration="none"
          color={
            isNavItemActive(pathname, ROUTES.CITIZEN.COMPLAINTS) ? 'action.primary' : 'fg.default'
          }
        >
          <Link href={ROUTES.CITIZEN.COMPLAINTS}>
            <FileWarning size={18} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
            <Text fontSize="xs" fontWeight="medium">
              {tNav('complaints')}
            </Text>
          </Link>
        </Box>
        <Box
          asChild
          display="flex"
          flexDirection="column"
          alignItems="center"
          justifyContent="center"
          gap="0.5"
          minH="12"
          px="2"
          py="1"
          borderRadius="md"
          textDecoration="none"
          color={
            isNavItemActive(pathname, ROUTES.CITIZEN.NOTICES) ? 'action.primary' : 'fg.default'
          }
        >
          <Link href={ROUTES.CITIZEN.NOTICES}>
            <Megaphone size={18} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
            <Text fontSize="xs" fontWeight="medium">
              {tNav('notices')}
            </Text>
          </Link>
        </Box>
        <Box
          asChild
          display="flex"
          flexDirection="column"
          alignItems="center"
          justifyContent="center"
          gap="0.5"
          minH="12"
          px="2"
          py="1"
          borderRadius="md"
          textDecoration="none"
          color={
            isNavItemActive(pathname, ROUTES.CITIZEN.SCHEMES) ? 'action.primary' : 'fg.default'
          }
        >
          <Link href={ROUTES.CITIZEN.SCHEMES}>
            <Award size={18} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
            <Text fontSize="xs" fontWeight="medium">
              {tNav('schemes')}
            </Text>
          </Link>
        </Box>
        <chakra.button
          type="button"
          onClick={() => setMobileNavOpen(true)}
          display="flex"
          flexDirection="column"
          alignItems="center"
          justifyContent="center"
          gap="0.5"
          minH="12"
          px="2"
          py="1"
          borderRadius="md"
          color="action.primary"
        >
          <MenuIcon size={18} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
          <Text fontSize="xs" fontWeight="semibold">
            {tNav('menu')}
          </Text>
        </chakra.button>
      </Flex>

      {/* Mobile Navigation Drawer */}
      <AppDrawer
        open={isMobileNavOpen}
        onOpenChange={setMobileNavOpen}
        placement="start"
        size="xs"
        title={village.name[locale]}
        description={tApp('tagline')}
        closeLabel={tCommon('close')}
      >
        <Stack gap="4">
          <Stack gap="2" pb="3" borderBottomWidth="1px" borderColor="border.default">
            <FontSizeControl size="sm" />
            <ReadAloudButton targetId="main-content" size="sm" />
          </Stack>
          <Stack as="nav" aria-label={tNav('menu')} gap="1">
            {allCitizenNav.map((item) => (
              <NavItemRow
                key={item.id}
                item={item}
                label={t(item.labelKey)}
                upcomingLabel={tCommon('upcoming')}
                isActive={isNavItemActive(pathname, item.href)}
                onNavigate={() => setMobileNavOpen(false)}
              />
            ))}
          </Stack>
        </Stack>
      </AppDrawer>

      {/* Logout Confirmation */}
      <ConfirmDialog
        open={logoutOpen}
        onOpenChange={setLogoutOpen}
        title={tAuth('logoutConfirmTitle')}
        description={tAuth('logoutConfirmDesc')}
        confirmLabel={tNav('logout')}
        cancelLabel={tCommon('cancel')}
        danger
        onConfirm={handleConfirmLogout}
      />
    </Flex>
  );
}
