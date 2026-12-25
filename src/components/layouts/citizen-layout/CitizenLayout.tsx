import { Box, Flex, HStack, Stack, Text } from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import { LuBell, LuHouse, LuMegaphone, LuMenu as MenuIcon, LuMessageSquareWarning, LuUsers } from 'react-icons/lu';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useLocale, useTranslations } from '@/i18n/I18nContext';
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
import { apiGet, apiPost } from '@/services/api/request';
import type { PaginatedResponse } from '@/services/api/types';
import { useAuthStore, useUiStore } from '@/store';
import { ICON_SIZES, ICON_STROKE_WIDTH, JIVNARA_SHADOWS, TRANSLUCENT_SURFACES } from '@/theme';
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
  children?: ReactNode;
  unreadNotifications?: number;
  onLogout?: () => void;
}

export function CitizenLayout({ children, unreadNotifications, onLogout }: CitizenLayoutProps) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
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
        API_ENDPOINTS.ME.NOTIFICATIONS,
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
  const isAuthenticated = authStatus === 'authenticated' && Boolean(user);
  const primaryNav = isAuthenticated
    ? allCitizenNav.filter((item) => item.primaryNav)
    : allCitizenNav.filter((item) =>
        ['citizen-home', 'citizen-services', 'citizen-notices', 'citizen-gram-sabha'].includes(
          item.id,
        ),
      );

  const handleConfirmLogout = () => {
    void apiPost(API_ENDPOINTS.AUTH.LOGOUT).catch(() => undefined);
    logout();
    if (onLogout) {
      onLogout();
      return;
    }
    navigate(ROUTES.AUTH.LOGIN, { replace: true });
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
        borderColor="#E2E8F0"
        boxShadow="0 1px 3px rgba(18, 54, 91, 0.06)"
        position="sticky"
        top="0"
        zIndex="sticky"
      >
        <Box
          h="3px"
          w="full"
          aria-hidden="true"
          style={{
            background:
              'linear-gradient(90deg, #E87919 0%, #E87919 33.3%, #FFFFFF 33.3%, #FFFFFF 66.6%, #27833B 66.6%, #27833B 100%)',
          }}
        />
        <ResponsiveContainer py={0}>
          {/* Desktop Navbar (Single-line even under accessibility font scaling) */}
          <Flex
            display={{ base: 'none', lg: 'flex' }}
            minH="72px"
            alignItems="center"
            justifyContent="space-between"
            gap={{ lg: '2', xl: '4' }}
            py="2"
            flexWrap="nowrap"
          >
            {/* Left: Logo + Portal Title & Subtitle */}
            <Box flexShrink={0} minW="0" maxW={{ lg: '185px', xl: '240px', '2xl': '275px' }} overflow="hidden">
              <BrandMark
                title={tApp('name')}
                subtitle={tApp('tagline')}
                href={ROUTES.CITIZEN.ROOT}
              />
            </Box>

            {/* Center: Horizontal Primary Navigation Links */}
            <HStack
              as="nav"
              aria-label={tNav('menu')}
              gap={{ lg: '1', xl: '1.5', '2xl': '2.5' }}
              flexWrap="nowrap"
              flexShrink={1}
              minW="0"
            >
              {primaryNav.map((item) => {
                const label = t(item.labelKey);
                const active = isNavItemActive(pathname, item.href);

                return (
                  <Box
                    key={item.id}
                    asChild
                    display="inline-flex"
                    alignItems="center"
                    minH="36px"
                    px={{ lg: '7px', xl: '10px', '2xl': '13px' }}
                    py="1.5"
                    borderRadius="md"
                    textDecoration="none"
                    whiteSpace="nowrap"
                    flexShrink={0}
                    fontSize={{
                      lg: 'clamp(12px, 0.8rem, 13.5px)',
                      xl: 'clamp(13.5px, 0.88rem, 15px)',
                      '2xl': 'clamp(14px, 0.92rem, 15.5px)',
                    }}
                    fontWeight={active ? '700' : '600'}
                    bg={active ? '#FFF3E5' : 'transparent'}
                    color={active ? '#C9610D' : '#12365B'}
                    borderBottomWidth="2px"
                    borderBottomColor={active ? '#E87919' : 'transparent'}
                    transition="all 150ms ease"
                    _hover={{ bg: active ? '#FFF3E5' : '#EAF2F8', color: active ? '#C9610D' : '#12365B' }}
                    aria-current={active ? 'page' : undefined}
                  >
                    <Link to={item.href}>{label}</Link>
                  </Box>
                );
              })}
            </HStack>

            {/* Right: Compact Font Size + Language Switcher + Notifications + Profile/Login */}
            <HStack gap={{ lg: '1.5', xl: '2.5' }} flexShrink={0} flexWrap="nowrap">
              <FontSizeControl size="sm" />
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
                onOpenProfile={() => navigate(ROUTES.CITIZEN.PROFILE)}
                onOpenPreferences={() => navigate(ROUTES.CITIZEN.PREFERENCES)}
                onRequestLogout={() => setLogoutOpen(true)}
              />
            </HStack>
          </Flex>

          {/* Mobile & Tablet Navbar (Consistent Sky-Blue / White theme, zero crowding) */}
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
                bg="#FFFFFFB8"
                borderWidth="1px"
                borderColor="#DCE5EE"
                color="#0F3D6E"
                cursor="pointer"
                transition="all 150ms ease"
                _hover={{ bg: '#EBF2F9', borderColor: '#0F3D6E' }}
                style={TRANSLUCENT_SURFACES.headerControl}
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
                shortTitle={tApp('shortName')}
                href={ROUTES.CITIZEN.ROOT}
                compact
              />
            </HStack>

            <HStack gap={{ base: '1.5', md: '2' }} flexShrink={0} flexWrap="nowrap">
              <Box display={{ base: 'none', md: 'block' }}>
                <FontSizeControl size="sm" />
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
                onOpenProfile={() => navigate(ROUTES.CITIZEN.PROFILE)}
                onOpenPreferences={() => navigate(ROUTES.CITIZEN.PREFERENCES)}
                onRequestLogout={() => setLogoutOpen(true)}
              />
            </HStack>
          </Flex>
        </ResponsiveContainer>
      </Box>

      {/* Main Content (Zero top/bottom gap on homepage so warm wave background meets navbar & footer seamlessly) */}
      <Box
        as="main"
        id="main-content"
        tabIndex={-1}
        flex="1"
        bg={pathname === ROUTES.CITIZEN.ROOT ? '#FAF9F3' : undefined}
        pt={pathname === ROUTES.CITIZEN.ROOT ? '0' : { base: 4, md: 6, lg: 7 }}
        pb={pathname === ROUTES.CITIZEN.ROOT ? '0' : { base: 4, md: 6, lg: 7 }}
      >
        {children ?? <Outlet />}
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
        bg="#FFFFFFEB"
        borderTopWidth="1px"
        borderColor="#E7EDF3"
        boxShadow={JIVNARA_SHADOWS.bottomNav}
        style={TRANSLUCENT_SURFACES.stickyNav}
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
          bg={isNavItemActive(pathname, ROUTES.CITIZEN.ROOT) ? '#FFF2E6' : 'transparent'}
          color={isNavItemActive(pathname, ROUTES.CITIZEN.ROOT) ? '#E65100' : '#0F3D6E'}
        >
          <Link to={ROUTES.CITIZEN.ROOT}>
            <LuHouse size={18} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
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
          bg={isNavItemActive(pathname, ROUTES.CITIZEN.COMPLAINTS) ? '#FFF2E6' : 'transparent'}
          color={isNavItemActive(pathname, ROUTES.CITIZEN.COMPLAINTS) ? '#E65100' : '#0F3D6E'}
        >
          <Link to={ROUTES.CITIZEN.COMPLAINTS}>
            <LuMessageSquareWarning size={18} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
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
          bg={isNavItemActive(pathname, ROUTES.CITIZEN.NOTICES) ? '#FFF2E6' : 'transparent'}
          color={isNavItemActive(pathname, ROUTES.CITIZEN.NOTICES) ? '#E65100' : '#0F3D6E'}
        >
          <Link to={ROUTES.CITIZEN.NOTICES}>
            <LuMegaphone size={18} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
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
          bg={isNavItemActive(pathname, ROUTES.CITIZEN.GRAM_SABHA) ? '#FFF2E6' : 'transparent'}
          color={isNavItemActive(pathname, ROUTES.CITIZEN.GRAM_SABHA) ? '#E65100' : '#0F3D6E'}
        >
          <Link to={ROUTES.CITIZEN.GRAM_SABHA}>
            <LuUsers size={18} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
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
          bg={isNavItemActive(pathname, ROUTES.CITIZEN.NOTIFICATIONS) ? '#FFF2E6' : 'transparent'}
          color={isNavItemActive(pathname, ROUTES.CITIZEN.NOTIFICATIONS) ? '#E65100' : '#0F3D6E'}
        >
          <Link to={ROUTES.CITIZEN.NOTIFICATIONS}>
            <LuBell size={18} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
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
            bg="#F6F8FC"
            borderWidth="1px"
            borderColor="#E4EAF5"
            gap="2"
            flexWrap="wrap"
          >
            <FontSizeControl size="sm" />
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
