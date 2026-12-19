'use client';

import { Box, Flex, HStack, Stack, Text } from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import { Bell, Home, Megaphone, Menu as MenuIcon, MessageSquareWarning, Users } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { type ReactNode, useState } from 'react';
import { FontSizeControl, LanguageSwitcher, SkipToContent } from '@/components/accessibility';
import { ResponsiveContainer } from '@/components/common/responsive-container';
import { ConfirmDialog } from '@/components/feedback/confirm-dialog';
import { AppDrawer } from '@/components/feedback/drawer';
import { APP_CONFIG } from '@/config/app.config';
import { isNavItemActive } from '@/config/navigation.config';
import { ROUTES } from '@/config/routes.config';
import { QUERY_KEYS } from '@/lib/query-keys';
import { useMocksReady } from '@/mocks/MockProvider';
import { API_ENDPOINTS } from '@/services/api/endpoints';
import { apiGet } from '@/services/api/request';
import type { PaginatedResponse } from '@/services/api/types';
import { useAuthStore, useUiStore } from '@/store';
import { ICON_SIZES, ICON_STROKE_WIDTH, JIVNARA_SHADOWS } from '@/theme';
import { type AppLocale, type Notification, USER_ROLES } from '@/types';
import { getAllowedNavigation } from '@/utils/permissions';
import { CitizenFooter } from '../CitizenFooter';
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
    <Flex
      minH="100vh"
      direction="column"
      bg="bg.page"
      data-portal="citizen"
      pb={{ base: '76px', lg: '0' }}
    >
      <SkipToContent targetId="main-content" />

      {/* Single Clean Sticky Navigation Bar */}
      <Box
        as="header"
        bg="#FFFFFF"
        borderBottomWidth="1px"
        borderColor="#E5E7EB"
        boxShadow={JIVNARA_SHADOWS.searchAndButton}
        position="sticky"
        top="0"
        zIndex="sticky"
      >
        <Box display={{ base: 'none', md: 'block' }} bg="#1E3A5F" color="#FFFFFF">
          <ResponsiveContainer py={0}>
            <Flex minH="30px" alignItems="center" justifyContent="space-between" gap="3">
              <Text fontSize="0.75rem" fontWeight="600" lineHeight="1.5">
                {tNav('panchayatRaj')} • {village.name[locale]}, {village.district[locale]}
              </Text>
              <HStack gap="2">
                <Box
                  as="span"
                  px="2"
                  py="0.5"
                  bg="#FFFFFF"
                  color="#1E3A5F"
                  borderRadius="4px"
                  fontSize="0.6875rem"
                  fontWeight="700"
                  lineHeight="1.4"
                >
                  {tNav('digitalIndia')}
                </Box>
                <Box
                  as="span"
                  px="2"
                  py="0.5"
                  bg="#FFFFFF"
                  color="#1E3A5F"
                  borderRadius="4px"
                  fontSize="0.6875rem"
                  fontWeight="700"
                  lineHeight="1.4"
                >
                  {tNav('swachhBharat')}
                </Box>
              </HStack>
            </Flex>
          </ResponsiveContainer>
        </Box>

        <ResponsiveContainer py={0}>
          <Flex
            display={{ base: 'none', lg: 'flex' }}
            minH="64px"
            alignItems="center"
            justifyContent="space-between"
            gap="4"
            py="2"
            flexWrap="nowrap"
          >
            <Box flexShrink={0} minW="0">
              <BrandMark
                title={tApp('name')}
                subtitle={tApp('tagline')}
                href={ROUTES.CITIZEN.ROOT}
              />
            </Box>

            <HStack gap={{ lg: '1.5', xl: '2.5' }} flexShrink={0} flexWrap="nowrap">
              <FontSizeControl size="sm" notation="latin" />
              <LanguageSwitcher size="sm" showIcon={false} shortLabels />
              {user ? (
                <NotificationBellButton
                  unreadCount={resolvedUnreadCount}
                  href={ROUTES.CITIZEN.NOTIFICATIONS}
                />
              ) : null}
              <ProfileMenu
                portalTheme="citizen"
                userName={user?.fullName}
                roleLabel={user ? t('citizen.portalTitle') : undefined}
                signInHref={ROUTES.AUTH.LOGIN}
                onOpenProfile={() => router.push(ROUTES.CITIZEN.PROFILE)}
                onOpenPreferences={() => router.push(ROUTES.CITIZEN.PREFERENCES)}
                onRequestLogout={() => setLogoutOpen(true)}
              />
            </HStack>
          </Flex>

          <Box display={{ base: 'none', lg: 'block' }} borderTopWidth="1px" borderColor="#E5E7EB">
            <HStack
              as="nav"
              aria-label={tNav('menu')}
              gap="1"
              minH="44px"
              overflowX="auto"
              whiteSpace="nowrap"
            >
              {primaryNav.map((item) => {
                const label =
                  item.id === 'citizen-local-services' ? tNav('citizenServices') : t(item.labelKey);
                const active = isNavItemActive(pathname, item.href);

                return (
                  <Box
                    key={item.id}
                    asChild
                    display="inline-flex"
                    alignItems="center"
                    justifyContent="center"
                    alignSelf="stretch"
                    minH="44px"
                    px={{ lg: '2.5', xl: '3.5' }}
                    borderBottomWidth="3px"
                    borderBottomColor={active ? '#9A5B25' : 'transparent'}
                    color={active ? '#7C451B' : '#475569'}
                    fontSize="0.875rem"
                    fontWeight={active ? '700' : '500'}
                    textDecoration="none"
                    flexShrink={0}
                    _hover={{ color: '#9A5B25', bg: '#F8FAFC' }}
                    aria-current={active ? 'page' : undefined}
                  >
                    <Link href={item.href}>{label}</Link>
                  </Box>
                );
              })}
            </HStack>
          </Box>

          {/* Compact mobile and tablet identity bar */}
          <Flex
            display={{ base: 'flex', lg: 'none' }}
            minH={{ base: '60px', md: '68px' }}
            alignItems="center"
            justifyContent="space-between"
            gap="2"
            py="2"
            flexWrap="nowrap"
          >
            <HStack gap={{ base: '2', md: '2.5' }} minW="0" flex="1">
              <Box
                asChild
                display="inline-flex"
                alignItems="center"
                justifyContent="center"
                w="36px"
                h="36px"
                flexShrink={0}
                borderRadius="12px"
                bg="#FFFFFF"
                borderWidth="1px"
                borderColor="#E5E7EB"
                color="#9A5B25"
                cursor="pointer"
                transition="all 150ms ease"
                _hover={{ bg: '#F8FAFC', borderColor: '#9A5B25' }}
              >
                <button
                  type="button"
                  aria-label={tNav('openMenu')}
                  onClick={() => setMobileNavOpen(true)}
                >
                  <MenuIcon
                    size={ICON_SIZES.md}
                    strokeWidth={ICON_STROKE_WIDTH}
                    aria-hidden="true"
                  />
                </button>
              </Box>
              <BrandMark
                title={tApp('name')}
                shortTitle={tApp('name')}
                href={ROUTES.CITIZEN.ROOT}
                compact
              />
            </HStack>

            <HStack gap={{ base: '1.5', md: '2' }} flexShrink={0} flexWrap="nowrap">
              <Box display={{ base: 'none', md: 'block' }}>
                <FontSizeControl size="sm" notation="latin" />
              </Box>
              <LanguageSwitcher size="sm" showIcon={false} shortLabels />
              {user ? (
                <NotificationBellButton
                  unreadCount={resolvedUnreadCount}
                  href={ROUTES.CITIZEN.NOTIFICATIONS}
                />
              ) : null}
              <ProfileMenu
                portalTheme="citizen"
                userName={user?.fullName}
                roleLabel={user ? t('citizen.portalTitle') : undefined}
                signInHref={ROUTES.AUTH.LOGIN}
                onOpenProfile={() => router.push(ROUTES.CITIZEN.PROFILE)}
                onOpenPreferences={() => router.push(ROUTES.CITIZEN.PREFERENCES)}
                onRequestLogout={() => setLogoutOpen(true)}
              />
            </HStack>
          </Flex>
        </ResponsiveContainer>
      </Box>

      {/* Main Content (Single consistent fluid container padding) */}
      <Box as="main" id="main-content" tabIndex={-1} flex="1" py={{ base: 4, md: 6, lg: 7 }}>
        {children}
      </Box>

      {/* Shared 4-Column Responsive Footer */}
      <CitizenFooter />

      {/* 5-Item Mobile Bottom Navigation */}
      <Flex
        as="nav"
        aria-label={tNav('menu')}
        display={{ base: 'flex', lg: 'none' }}
        position="fixed"
        bottom="0"
        insetInline="0"
        minH="64px"
        bg="#FFFFFF"
        borderTopWidth="1px"
        borderColor="#E5E7EB"
        boxShadow={JIVNARA_SHADOWS.bottomNav}
        px="1.5"
        pt="1.5"
        pb="max(6px, env(safe-area-inset-bottom))"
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
          minW="14"
          px="2.5"
          py="1"
          borderRadius="12px"
          textDecoration="none"
          bg={isNavItemActive(pathname, ROUTES.CITIZEN.ROOT) ? '#FFF0DB' : 'transparent'}
          color={isNavItemActive(pathname, ROUTES.CITIZEN.ROOT) ? '#7C451B' : '#64748B'}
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
          minW="14"
          px="2.5"
          py="1"
          borderRadius="12px"
          textDecoration="none"
          bg={isNavItemActive(pathname, ROUTES.CITIZEN.COMPLAINTS) ? '#FFF0DB' : 'transparent'}
          color={isNavItemActive(pathname, ROUTES.CITIZEN.COMPLAINTS) ? '#7C451B' : '#64748B'}
        >
          <Link href={ROUTES.CITIZEN.COMPLAINTS}>
            <MessageSquareWarning size={18} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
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
          minW="14"
          px="2.5"
          py="1"
          borderRadius="12px"
          textDecoration="none"
          bg={isNavItemActive(pathname, ROUTES.CITIZEN.NOTICES) ? '#FFF0DB' : 'transparent'}
          color={isNavItemActive(pathname, ROUTES.CITIZEN.NOTICES) ? '#7C451B' : '#64748B'}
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
          minW="14"
          px="2.5"
          py="1"
          borderRadius="12px"
          textDecoration="none"
          bg={isNavItemActive(pathname, ROUTES.CITIZEN.GRAM_SABHA) ? '#FFF0DB' : 'transparent'}
          color={isNavItemActive(pathname, ROUTES.CITIZEN.GRAM_SABHA) ? '#7C451B' : '#64748B'}
        >
          <Link href={ROUTES.CITIZEN.GRAM_SABHA}>
            <Users size={18} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
            <Text fontSize="xs" fontWeight="medium">
              {tNav('gramSabha')}
            </Text>
          </Link>
        </Box>
        <Box
          asChild
          position="relative"
          display="flex"
          flexDirection="column"
          alignItems="center"
          justifyContent="center"
          gap="0.5"
          minH="12"
          minW="14"
          px="2.5"
          py="1"
          borderRadius="12px"
          textDecoration="none"
          bg={isNavItemActive(pathname, ROUTES.CITIZEN.NOTIFICATIONS) ? '#FFF0DB' : 'transparent'}
          color={isNavItemActive(pathname, ROUTES.CITIZEN.NOTIFICATIONS) ? '#7C451B' : '#64748B'}
        >
          <Link href={ROUTES.CITIZEN.NOTIFICATIONS}>
            <Bell size={18} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
            <Text fontSize="xs" fontWeight="medium">
              {tNav('alertsShort')}
            </Text>
            {user && resolvedUnreadCount > 0 ? (
              <Box
                as="span"
                position="absolute"
                top="2px"
                right="8px"
                minW="16px"
                h="16px"
                px="1"
                display="inline-flex"
                alignItems="center"
                justifyContent="center"
                bg="#AE1633"
                color="#FFFFFF"
                borderWidth="1.5px"
                borderColor="#FFFFFF"
                borderRadius="full"
                fontSize="10px"
                fontWeight="700"
                lineHeight="1"
              >
                {resolvedUnreadCount > 99 ? '99+' : resolvedUnreadCount}
              </Box>
            ) : null}
          </Link>
        </Box>
      </Flex>

      {/* Mobile Navigation Drawer (Font controls + Village info + Secondary links) */}
      <AppDrawer
        open={isMobileNavOpen}
        onOpenChange={setMobileNavOpen}
        placement="start"
        size="xs"
        portalTheme="citizen"
        title={village.name[locale]}
        description={`${village.district[locale]}, ${village.state[locale]}`}
        closeLabel={tCommon('close')}
      >
        <Stack gap="4">
          <HStack
            justifyContent="space-between"
            alignItems="center"
            p="2.5"
            borderRadius="lg"
            bg="#F8FAFC"
            borderWidth="1px"
            borderColor="#E5E7EB"
            gap="2"
            flexWrap="wrap"
          >
            <FontSizeControl size="sm" notation="latin" />
            <LanguageSwitcher size="sm" showIcon={false} shortLabels />
          </HStack>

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
