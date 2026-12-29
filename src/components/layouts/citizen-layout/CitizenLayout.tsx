import { Box, Flex, HStack, Stack, Text } from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import { LuBell, LuHouse, LuMegaphone, LuMessageSquareWarning, LuUsers } from 'react-icons/lu';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useLocale, useTranslations } from '@/i18n/I18nContext';
import { type ReactNode, useState } from 'react';
import { FontSizeControl, LanguageSwitcher, SkipToContent } from '@/components/accessibility';
import { AppBackground } from '@/components/common/AppBackground';
import { ConfirmDialog } from '@/components/feedback/confirm-dialog';
import { AppDrawer } from '@/components/feedback/drawer';
import { APP_CONFIG } from '@/config/app.config';
import { isNavItemActive } from '@/config/navigation.config';
import { ROUTES } from '@/config/routes.config';
import { QUERY_KEYS } from '@/lib/query-keys';
import { API_ENDPOINTS } from '@/services/api/endpoints';
import { apiGet, apiPost } from '@/services/api/request';
import type { PaginatedResponse } from '@/services/api/types';
import { useAuthStore, useUiStore } from '@/store';
import { useAuthQueryReady, useMobileNavDrawerSync } from '@/hooks';
import { ICON_STROKE_WIDTH, JIVNARA_SHADOWS, TRANSLUCENT_SURFACES } from '@/theme';
import { type AppLocale, type Notification, USER_ROLES } from '@/types';
import { getAllowedNavigation } from '@/utils/permissions';
import { CitizenFooter } from '../CitizenFooter';
import { NavItemRow } from '../shared/LayoutControls';
import { CitizenHeader } from './CitizenHeader';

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
  const tAuth = useTranslations('auth');
  const tCommon = useTranslations('common');
  const tNav = useTranslations('navigation');

  const user = useAuthStore((state) => state.user);
  const authStatus = useAuthStore((state) => state.status);
  const logout = useAuthStore((state) => state.logout);
  const isMobileNavOpen = useUiStore((state) => state.isMobileNavOpen);
  const setMobileNavOpen = useUiStore((state) => state.setMobileNavOpen);
  const { isProtectedReady } = useAuthQueryReady();

  const [logoutOpen, setLogoutOpen] = useState(false);
  const { effectiveMobileNavOpen } = useMobileNavDrawerSync(
    pathname,
    isMobileNavOpen,
    setMobileNavOpen,
  );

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
    enabled: isProtectedReady && unreadNotifications === undefined,
    staleTime: 60_000,
  });

  const resolvedUnreadCount =
    unreadNotifications ?? notificationSummaryQuery.data?.data.unreadCount ?? 0;

  const village = APP_CONFIG.activeVillage;
  const allCitizenNav = getAllowedNavigation(USER_ROLES.CITIZEN);
  const isAuthenticated = authStatus === 'authenticated' && Boolean(user);
  const primaryNav = allCitizenNav.filter((item) => item.primaryNav);
  const isHomeRoute = pathname === ROUTES.CITIZEN.ROOT;
  const isRedesignedFullBleedRoute =
    isHomeRoute ||
    pathname === ROUTES.CITIZEN.NOTICES ||
    pathname === ROUTES.CITIZEN.SERVICES ||
    pathname === ROUTES.CITIZEN.GRAM_SABHA ||
    pathname === ROUTES.CITIZEN.SCHEMES ||
    pathname === ROUTES.CITIZEN.MEMBERS;

  const handleConfirmLogout = () => {
    void apiPost(API_ENDPOINTS.AUTH.LOGOUT).catch(() => undefined);
    navigate(ROUTES.AUTH.LOGIN, { replace: true });
    logout();
    if (onLogout) {
      onLogout();
    }
  };

  return (
    <Flex
      minH="100dvh"
      direction="column"
      data-portal="citizen"
      pb={{ base: '76px', lg: '0' }}
    >
      <SkipToContent targetId="main-content" />

      {/* Shared Two-Row Citizen Header & Navigation Bar */}
      <CitizenHeader
        village={village}
        navItems={primaryNav}
        pathname={pathname}
        user={isAuthenticated ? user : null}
        unreadCount={resolvedUnreadCount}
        onOpenMobileMenu={() => setMobileNavOpen(true)}
        onOpenProfile={() => navigate(ROUTES.CITIZEN.PROFILE)}
        onOpenPreferences={() => navigate(ROUTES.CITIZEN.PREFERENCES)}
        onRequestLogout={() => setLogoutOpen(true)}
      />

      {/* Main Content */}
      <Box
        as="main"
        id="main-content"
        tabIndex={-1}
        flex="1"
        className="gpdp-app-bg-host"
        pt={isRedesignedFullBleedRoute ? '0' : { base: 4, md: 6, lg: 7 }}
        pb={isHomeRoute ? '0' : { base: 6, md: 8 }}
      >
        <AppBackground />
        <Box className="gpdp-app-bg-content">{children ?? <Outlet />}</Box>
      </Box>

      {/* Shared 4-Column Responsive Footer with Top Wave (Home renders its own bottom wave) */}
      <CitizenFooter showTopWave={!isHomeRoute} />

      {/* 5-Item Mobile Bottom Navigation */}
      <Flex
        as="nav"
        aria-label={tNav('menu')}
        display={{ base: 'flex', lg: 'none' }}
        position="fixed"
        bottom="0"
        insetInline="0"
        minH="64px"
        bg="#FFFFFFF2"
        borderTopWidth="1px"
        borderColor="#E2E8F0"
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
        {[
          {
            href: ROUTES.CITIZEN.ROOT,
            label: tNav('home'),
            icon: <LuHouse size={18} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />,
          },
          {
            href: ROUTES.CITIZEN.COMPLAINTS,
            label: tNav('complaints'),
            icon: (
              <LuMessageSquareWarning size={18} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
            ),
          },
          {
            href: ROUTES.CITIZEN.NOTICES,
            label: tNav('notices'),
            icon: <LuMegaphone size={18} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />,
          },
          {
            href: ROUTES.CITIZEN.GRAM_SABHA,
            label: tNav('gramSabha'),
            icon: <LuUsers size={18} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />,
          },
          {
            href: ROUTES.CITIZEN.NOTIFICATIONS,
            label: tNav('alertsShort'),
            icon: <LuBell size={18} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />,
            showBadge: true,
          },
        ].map((tab) => {
          const active = isNavItemActive(pathname, tab.href);
          return (
            <Box
              key={tab.href}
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
              borderRadius="10px"
              textDecoration="none"
              bg={active ? '#FFF3E5' : 'transparent'}
              color={active ? '#E87919' : '#12365B'}
            >
              <Link to={tab.href}>
                {tab.icon}
                <Text fontSize="xs" fontWeight={active ? 'bold' : 'medium'}>
                  {tab.label}
                </Text>
                {tab.showBadge && user && resolvedUnreadCount > 0 ? (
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
          );
        })}
      </Flex>

      {/* Mobile Navigation Drawer */}
      <AppDrawer
        open={effectiveMobileNavOpen}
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
            bg="#FAF9F3"
            borderWidth="1px"
            borderColor="#E2E8F0"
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
