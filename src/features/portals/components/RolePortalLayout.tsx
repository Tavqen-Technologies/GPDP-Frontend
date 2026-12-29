import { Badge, Box, Flex, HStack, Stack, Text, Tooltip } from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import { LuLogOut, LuMenu as MenuIcon, LuPanelLeftClose, LuPanelLeftOpen } from 'react-icons/lu';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useLocale, useTranslations } from '@/i18n/I18nContext';
import { type ReactNode, useEffect, useRef, useState } from 'react';
import { FontSizeControl, LanguageSwitcher, SkipToContent } from '@/components/accessibility';
import { AppBackground } from '@/components/common/AppBackground';
import { BrandLogo } from '@/components/common/BrandLogo';
import { ConfirmDialog } from '@/components/feedback/confirm-dialog';
import { AppDrawer } from '@/components/feedback/drawer';
import { NotificationBellButton, ProfileMenu } from '@/components/layouts/shared/LayoutControls';
import { APP_CONFIG } from '@/config/app.config';
import { getGpdpIconMeta } from '@/config/icon.config';
import { ROUTES } from '@/config/routes.config';
import { API_ENDPOINTS } from '@/services/api/endpoints';
import { apiPost } from '@/services/api/request';
import { QUERY_KEYS } from '@/lib/query-keys';
import { useAuthStore, useUiStore } from '@/store';
import { useAuthQueryReady, useMobileNavDrawerSync } from '@/hooks';
import { ICON_SIZES, ICON_STROKE_WIDTH, JIVNARA_SHADOWS, TRANSLUCENT_SURFACES } from '@/theme';
import type { AppLocale } from '@/types';
import { getPortalMetaBySlug } from '../role-metadata';
import { portalService } from '../services/portal.service';
import type { PortalNavItemConfig, PortalRoleSlug } from '../types';

function renderNavIcon(iconKey: PortalNavItemConfig['iconKey'], active: boolean) {
  const IconComp = getGpdpIconMeta(iconKey).icon;
  return (
    <IconComp
      size={20}
      strokeWidth={ICON_STROKE_WIDTH}
      color={active ? '#E65100' : '#0F3D6E'}
      aria-hidden="true"
    />
  );
}

export function RolePortalLayout({
  roleSlug,
  children,
}: {
  roleSlug: PortalRoleSlug;
  children?: ReactNode;
}) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const locale = useLocale() as AppLocale;
  const tApp = useTranslations('app');
  const { isProtectedReady } = useAuthQueryReady();
  const user = useAuthStore((state) => state.user);
  const clearSession = useAuthStore((state) => state.clearSession);
  const { isSidebarOpen, toggleSidebar, isMobileNavOpen, setMobileNavOpen } = useUiStore();
  const [logoutOpen, setLogoutOpen] = useState(false);
  const mainScrollRef = useRef<HTMLDivElement>(null);
  const { effectiveMobileNavOpen, triggerRef: mobileMenuTriggerRef } = useMobileNavDrawerSync(
    pathname,
    isMobileNavOpen,
    setMobileNavOpen,
  );

  const meta = getPortalMetaBySlug(roleSlug);

  useEffect(() => {
    if (mainScrollRef.current) {
      mainScrollRef.current.scrollTop = 0;
    }
  }, [pathname]);

  const notificationsQuery = useQuery({
    queryKey: QUERY_KEYS.userScoped.portalNotifications(roleSlug),
    queryFn: () => portalService.getNotifications(roleSlug),
    enabled: isProtectedReady,
    staleTime: 60_000,
  });

  const profileQuery = useQuery({
    queryKey: QUERY_KEYS.userScoped.portalProfile(roleSlug, user?.id ?? 'active'),
    queryFn: () => portalService.getProfile(roleSlug),
    enabled: isProtectedReady,
    staleTime: 60_000,
  });

  const unreadCount = notificationsQuery.data?.unreadCount ?? 0;
  const sidebarItems = meta.navItems;
  const bottomNavItems = sidebarItems.filter((item) => meta.mobileBottomNavIds.includes(item.id));

  const activeNavItem =
    sidebarItems.find((item) =>
      item.href === meta.dashboardRoute
        ? pathname === item.href || pathname === meta.rootRoute
        : pathname === item.href || pathname.startsWith(`${item.href}/`),
    ) ?? sidebarItems[0];

  const handleConfirmLogout = () => {
    void apiPost(API_ENDPOINTS.AUTH.LOGOUT).catch(() => undefined);
    setLogoutOpen(false);
    navigate(ROUTES.AUTH.LOGIN, { replace: true });
    clearSession();
  };

  return (
    <Flex
      h={{ base: 'auto', lg: '100dvh' }}
      minH="100dvh"
      w="full"
      bg="#FDFBF7"
      overflow={{ base: 'visible', lg: 'hidden' }}
      data-portal={roleSlug}
    >
      <SkipToContent targetId="main-content" />

      {/* Desktop Fixed Sidebar */}
      <Box
        as="aside"
        display={{ base: 'none', lg: 'flex' }}
        flexDirection="column"
        h="100dvh"
        w={isSidebarOpen ? '248px' : '72px'}
        flexShrink={0}
        position="relative"
        zIndex="sidebar"
        bg="#FFFFFF"
        borderRightWidth="1px"
        borderColor="#E7EDF3"
        overflow="hidden"
        transition="width 220ms cubic-bezier(0.2, 0.8, 0.2, 1)"
      >
        <Flex
          h="70px"
          px={isSidebarOpen ? '4' : '2'}
          alignItems="center"
          justifyContent={isSidebarOpen ? 'flex-start' : 'center'}
          gap="3"
          borderBottomWidth="1px"
          borderColor="#E7EDF3"
          flexShrink={0}
        >
          <BrandLogo
            size="38px"
            borderRadius="12px"
            borderColor="#DCE5EE"
            decorative
          />
          {isSidebarOpen ? (
            <Stack gap="0" minW="0" flex="1">
              <Text fontSize="0.9375rem" fontWeight="700" color="#111827" lineHeight="1.3">
                {meta.portalName[locale]}
              </Text>
              <Text fontSize="0.72rem" color="#64748B" lineHeight="1.3">
                {tApp('shortName')} • {APP_CONFIG.activeVillage.name[locale]}
              </Text>
            </Stack>
          ) : null}
        </Flex>

        <Box as="nav" flex="1" minH="0" overflowY="auto" p="2.5" aria-label={meta.portalName[locale]}>
          <Stack gap="1">
            {sidebarItems.map((item) => {
              const isActive = item.id === activeNavItem?.id;
              const label = locale === 'hi' ? item.labelHi : item.labelEn;
              const linkNode = (
                <Link
                  key={item.id}
                  to={item.href}
                  aria-label={label}
                  aria-current={isActive ? 'page' : undefined}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: isSidebarOpen ? 'flex-start' : 'center',
                    gap: '12px',
                    minHeight: '44px',
                    paddingLeft: isSidebarOpen ? '12px' : '0',
                    paddingRight: isSidebarOpen ? '12px' : '0',
                    borderRadius: '12px',
                    fontSize: '0.92rem',
                    fontWeight: isActive ? 700 : 500,
                    background: isActive ? '#FFF2E6' : 'transparent',
                    color: isActive ? '#E65100' : '#0F3D6E',
                    borderLeft: isActive && isSidebarOpen ? '3px solid #E65100' : 'none',
                    textDecoration: 'none',
                  }}
                >
                  {renderNavIcon(item.iconKey, isActive)}
                  {isSidebarOpen ? (
                    <Text as="span" lineHeight="1.4" flex="1">
                      {label}
                    </Text>
                  ) : null}
                </Link>
              );

              if (!isSidebarOpen) {
                return (
                  <Tooltip.Root key={item.id} positioning={{ placement: 'right' }}>
                    <Tooltip.Trigger asChild>{linkNode}</Tooltip.Trigger>
                    <Tooltip.Positioner>
                      <Tooltip.Content bg="#0F3D6E" color="#FFFFFF" px="2.5" py="1" borderRadius="6px">
                        {label}
                      </Tooltip.Content>
                    </Tooltip.Positioner>
                  </Tooltip.Root>
                );
              }
              return linkNode;
            })}
          </Stack>
        </Box>

        <Box p="2.5" borderTopWidth="1px" borderColor="#E4EAF5" flexShrink={0}>
          <Box asChild w="full">
            <button
              type="button"
              onClick={() => setLogoutOpen(true)}
              aria-label={locale === 'hi' ? 'लॉग आउट' : 'Logout'}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: isSidebarOpen ? 'flex-start' : 'center',
                gap: '12px',
                width: '100%',
                minHeight: '44px',
                paddingLeft: isSidebarOpen ? '12px' : '0',
                paddingRight: isSidebarOpen ? '12px' : '0',
                borderRadius: '10px',
                fontSize: '0.92rem',
                fontWeight: 600,
                color: '#B91C1C',
                background: 'transparent',
                cursor: 'pointer',
              }}
            >
              <LuLogOut size={20} strokeWidth={ICON_STROKE_WIDTH} />
              {isSidebarOpen ? <span>{locale === 'hi' ? 'लॉग आउट' : 'Logout'}</span> : null}
            </button>
          </Box>
        </Box>
      </Box>

      {/* Right Content Wrapper */}
      <Flex direction="column" flex="1" minW="0" minH="0" overflow={{ base: 'visible', lg: 'hidden' }}>
        <Box
          as="header"
          bg="#FFFFFF"
          borderBottomWidth="1px"
          borderColor="#E7EDF3"
          boxShadow={JIVNARA_SHADOWS.searchAndButton}
          h={{ base: '60px', lg: '70px' }}
          flexShrink={0}
          px={{ base: '3', md: '6' }}
          position={{ base: 'sticky', lg: 'relative' }}
          top="0"
          zIndex="navbar"
        >
          <Flex h="full" alignItems="center" justifyContent="space-between" gap="3">
            <HStack gap="2.5" minW="0">
              <Box
                asChild
                display={{ base: 'inline-flex', lg: 'none' }}
                alignItems="center"
                justifyContent="center"
                w="40px"
                h="40px"
                borderRadius="12px"
                borderWidth="1px"
                borderColor="#DCE5EE"
                bg="#EBF2F9"
                color="#0F3D6E"
                cursor="pointer"
                flexShrink={0}
              >
                <button
                  ref={mobileMenuTriggerRef}
                  type="button"
                  aria-label={locale === 'hi' ? 'मेनू खोलें' : 'Open menu'}
                  aria-expanded={effectiveMobileNavOpen}
                  onClick={() => setMobileNavOpen(true)}
                >
                  <MenuIcon size={20} strokeWidth={ICON_STROKE_WIDTH} />
                </button>
              </Box>

              <Box
                asChild
                display={{ base: 'none', lg: 'inline-flex' }}
                alignItems="center"
                justifyContent="center"
                w="36px"
                h="36px"
                borderRadius="12px"
                borderWidth="1px"
                borderColor="#DCE5EE"
                bg="#EBF2F9"
                color="#0F3D6E"
                cursor="pointer"
                flexShrink={0}
                _hover={{ bg: '#DCE8F5' }}
              >
                <button
                  type="button"
                  aria-label={isSidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
                  aria-expanded={isSidebarOpen}
                  onClick={toggleSidebar}
                >
                  {isSidebarOpen ? (
                    <LuPanelLeftClose size={18} strokeWidth={ICON_STROKE_WIDTH} />
                  ) : (
                    <LuPanelLeftOpen size={18} strokeWidth={ICON_STROKE_WIDTH} />
                  )}
                </button>
              </Box>

              <Stack gap="0" minW="0">
                <HStack gap="2" alignItems="center" minW="0">
                  <Text fontSize={{ base: '0.95rem', md: '1.125rem' }} fontWeight="700" color="#0F3D6E" lineHeight="1.35">
                    {locale === 'hi' ? activeNavItem?.labelHi : activeNavItem?.labelEn}
                  </Text>
                  <Badge display={{ base: 'none', md: 'inline-flex' }} bg="#FFF2E6" color="#E65100" borderRadius="full" px="2.5" py="0.5" fontSize="0.72rem" fontWeight="700">
                    {meta.title[locale]}
                  </Badge>
                </HStack>
                <Text display={{ base: 'none', sm: 'block' }} fontSize="0.75rem" color="#64748B">
                  {meta.portalName[locale]} / {locale === 'hi' ? activeNavItem?.labelHi : activeNavItem?.labelEn}
                </Text>
              </Stack>
            </HStack>

            <HStack gap={{ base: '1.5', md: '2.5' }} flexShrink={0}>
              <Box display={{ base: 'none', xl: 'block' }}>
                <FontSizeControl size="sm" />
              </Box>
              <LanguageSwitcher size="sm" showIcon={false} shortLabels />
              <NotificationBellButton
                href={meta.notificationsRoute}
                unreadCount={unreadCount}
              />
              <ProfileMenu
                userName={user?.fullName ?? meta.title[locale]}
                userAvatarUrl={
                  profileQuery.data !== undefined
                    ? profileQuery.data.profile.profileImageUrl
                    : user?.avatarUrl
                }
                roleLabel={meta.title[locale]}
                onOpenProfile={() => navigate(meta.profileRoute)}
                onOpenPreferences={() => navigate(meta.settingsRoute)}
                onRequestLogout={() => setLogoutOpen(true)}
              />
            </HStack>
          </Flex>
        </Box>

        <Flex
          ref={mainScrollRef}
          as="main"
          id="main-content"
          direction="column"
          flex="1"
          minH="0"
          minW="0"
          overflowY={{ base: 'visible', lg: 'auto' }}
        >
          <Box
            className="gpdp-app-bg-host"
            flex="1"
            w="full"
            display="flex"
            flexDirection="column"
          >
            <AppBackground />
            <Box
              className="gpdp-app-bg-content"
              flex="1"
              w="full"
              maxW="1320px"
              mx="auto"
              px={{ base: '4', md: '6', lg: '7' }}
              pt={{ base: '4', md: '6' }}
              pb={{ base: '92px', lg: '8' }}
            >
              {children ?? <Outlet />}
            </Box>
          </Box>

          <Box bg="#EBF2F9" borderTopWidth="1px" borderColor="#DCE5EE" px={{ base: '4', md: '6' }} py="4" pb={{ base: '84px', lg: '4' }}>
            <Flex
              maxW="1320px"
              mx="auto"
              alignItems="center"
              justifyContent="space-between"
              gap="2"
              flexWrap="wrap"
              fontSize="0.8125rem"
              color="#64748B"
            >
              <Text>
                © {new Date().getFullYear()} {tApp('name')} • {meta.portalName[locale]}
              </Text>
              <Text>
                Designed &amp; Developed by <strong style={{ color: '#0F3D6E' }}>TAVQEN Technologies</strong>
              </Text>
            </Flex>
          </Box>
        </Flex>
      </Flex>

      {/* Mobile Navigation Drawer */}
      <AppDrawer
        open={effectiveMobileNavOpen}
        onOpenChange={(open) => setMobileNavOpen(open)}
        placement="start"
        size="xs"
        title={meta.portalName[locale]}
        closeLabel={locale === 'hi' ? 'बंद करें' : 'Close menu'}
        finalFocusEl={() => mobileMenuTriggerRef.current}
      >
        <Stack gap="1.5">
          {sidebarItems.map((item) => {
            const isActive = item.id === activeNavItem?.id;
            return (
              <Link
                key={item.id}
                to={item.href}
                onClick={() => setMobileNavOpen(false)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  minHeight: '44px',
                  padding: '8px 12px',
                  borderRadius: '10px',
                  fontWeight: isActive ? 700 : 500,
                  background: isActive ? '#FFF2E6' : 'transparent',
                  color: isActive ? '#E65100' : '#0F3D6E',
                  textDecoration: 'none',
                }}
              >
                {renderNavIcon(item.iconKey, isActive)}
                <span>{locale === 'hi' ? item.labelHi : item.labelEn}</span>
              </Link>
            );
          })}
          <Box pt="3" borderTopWidth="1px" borderColor="#E4EAF5">
            <FontSizeControl size="sm" />
          </Box>
          <Box pt="2">
            <button
              type="button"
              onClick={() => {
                setMobileNavOpen(false);
                setLogoutOpen(true);
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                width: '100%',
                minHeight: '44px',
                padding: '8px 12px',
                borderRadius: '10px',
                fontWeight: 600,
                color: '#B91C1C',
                background: '#FEE2E2',
                cursor: 'pointer',
              }}
            >
              <LuLogOut size={18} strokeWidth={ICON_STROKE_WIDTH} />
              <span>{locale === 'hi' ? 'लॉग आउट' : 'Logout'}</span>
            </button>
          </Box>
        </Stack>
      </AppDrawer>

      {/* Mobile Bottom Navigation */}
      <Box
        display={{ base: 'block', lg: 'none' }}
        position="fixed"
        bottom="0"
        insetX="0"
        bg="#FFFFFFEB"
        borderTopWidth="1px"
        borderColor="#E7EDF3"
        boxShadow={JIVNARA_SHADOWS.bottomNav}
        style={TRANSLUCENT_SURFACES.stickyNav}
        zIndex="sticky"
        px="1"
        py="1"
      >
        <Flex alignItems="center" justifyContent="space-around" gap="1">
          {bottomNavItems.map((item) => {
            const isActive = item.id === activeNavItem?.id;
            return (
              <Link
                key={item.id}
                to={item.href}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '2px',
                  flex: 1,
                  minHeight: '52px',
                  borderRadius: '12px',
                  background: isActive ? '#EBF2F9' : 'transparent',
                  color: isActive ? '#0F3D6E' : '#64748B',
                  textDecoration: 'none',
                }}
              >
                {renderNavIcon(item.iconKey, isActive)}
                <Text fontSize="0.65rem" fontWeight={isActive ? '700' : '500'} lineHeight="1.2" textAlign="center">
                  {locale === 'hi' ? item.labelHi : item.labelEn}
                </Text>
              </Link>
            );
          })}
        </Flex>
      </Box>

      <ConfirmDialog
        open={logoutOpen}
        onOpenChange={setLogoutOpen}
        title={locale === 'hi' ? 'पोर्टल से लॉग आउट करें?' : 'Sign out of portal?'}
        description={
          locale === 'hi'
            ? 'आपका वर्तमान सत्र समाप्त हो जाएगा और आप इस भूमिका के लॉगिन पृष्ठ पर लौटेंगे।'
            : 'Your current session will end and return you to this role login screen.'
        }
        confirmLabel={locale === 'hi' ? 'लॉग आउट' : 'Logout'}
        cancelLabel={locale === 'hi' ? 'रद्द करें' : 'Cancel'}
        danger
        onConfirm={handleConfirmLogout}
      />
    </Flex>
  );
}

void ICON_SIZES;
