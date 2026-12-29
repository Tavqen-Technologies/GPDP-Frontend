import { Badge, Box, Flex, HStack, Stack, Text } from '@chakra-ui/react';
import { LuLogOut, LuMenu as MenuIcon, LuPanelLeftClose, LuPanelLeftOpen } from 'react-icons/lu';
import { useLocation, useNavigate } from 'react-router-dom';
import { useLocale, useTranslations } from '@/i18n/I18nContext';
import { type ReactNode, useState } from 'react';
import { AccessibilityToolbar, SkipToContent } from '@/components/accessibility';
import { AppBackground } from '@/components/common/AppBackground';
import { ResponsiveContainer } from '@/components/common/responsive-container';
import { ConfirmDialog } from '@/components/feedback/confirm-dialog';
import { AppDrawer } from '@/components/feedback/drawer';
import { notify } from '@/components/feedback/toast';
import { Breadcrumb } from '@/components/navigation/breadcrumb';
import { AppButton } from '@/components/ui/button';
import { AppIconButton } from '@/components/ui/icon-button';
import { APP_CONFIG } from '@/config/app.config';
import { getBreadcrumbsForPath, isNavItemActive } from '@/config/navigation.config';
import { ROLES_CONFIG } from '@/config/roles.config';
import { ROUTES } from '@/config/routes.config';
import { useAuthStore, useUiStore } from '@/store';
import { useMobileNavDrawerSync } from '@/hooks';
import { ICON_SIZES, ICON_STROKE_WIDTH } from '@/theme';
import type { AppLocale, UserRole } from '@/types';
import { getAllowedNavigation } from '@/utils/permissions';
import { BrandMark, NavItemRow, NotificationBellButton, ProfileMenu } from './LayoutControls';

export interface DashboardShellProps {
  role: UserRole;
  portalSubtitle: string;
  children: ReactNode;
  unreadNotifications?: number;
  onLogout?: () => void;
}

export function DashboardShell({
  role,
  portalSubtitle,
  children,
  unreadNotifications = 0,
  onLogout,
}: DashboardShellProps) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const locale = useLocale() as AppLocale;
  const t = useTranslations();
  const tAuth = useTranslations('auth');
  const tCommon = useTranslations('common');
  const tNav = useTranslations('navigation');

  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  const isSidebarOpen = useUiStore((state) => state.isSidebarOpen);
  const toggleSidebar = useUiStore((state) => state.toggleSidebar);
  const isMobileNavOpen = useUiStore((state) => state.isMobileNavOpen);
  const setMobileNavOpen = useUiStore((state) => state.setMobileNavOpen);

  const [logoutOpen, setLogoutOpen] = useState(false);
  const { effectiveMobileNavOpen } = useMobileNavDrawerSync(
    pathname,
    isMobileNavOpen,
    setMobileNavOpen,
  );

  const navItems = getAllowedNavigation(role);
  const roleDef = ROLES_CONFIG[role];
  const roleDisplayName = roleDef.displayName[locale];
  const villageName = APP_CONFIG.activeVillage.name[locale];
  const breadcrumbs = getBreadcrumbsForPath(role, pathname).map((crumb) => ({
    label: t(crumb.labelKey),
    href: crumb.href,
  }));

  const handleConfirmLogout = () => {
    logout();
    if (onLogout) {
      onLogout();
      return;
    }
    navigate(ROUTES.AUTH.LOGIN);
  };

  const handleUpcomingNotice = (title: string) => {
    notify.info({
      title,
      description: tCommon('upcoming'),
    });
  };

  const sidebarContent = (isDrawer: boolean) => (
    <Stack gap="1.5" h="full" justifyContent="space-between">
      <Stack gap="1.5">
        {!isDrawer ? (
          <Flex
            alignItems="center"
            justifyContent={isSidebarOpen ? 'space-between' : 'center'}
            pb="3"
            mb="2"
            borderBottomWidth="1px"
            borderColor="border.default"
          >
            {isSidebarOpen ? (
              <BrandMark
                title={APP_CONFIG.shortName}
                subtitle={roleDisplayName}
                href={roleDef.defaultDashboard}
                compact
              />
            ) : null}
            <AppIconButton
              aria-label={isSidebarOpen ? tNav('collapseSidebar') : tNav('expandSidebar')}
              variant="ghost"
              size="sm"
              onClick={toggleSidebar}
              icon={
                isSidebarOpen ? (
                  <LuPanelLeftClose size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />
                ) : (
                  <LuPanelLeftOpen size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />
                )
              }
            />
          </Flex>
        ) : null}

        <Stack as="nav" aria-label={portalSubtitle} gap="1">
          {navItems.map((item) => (
            <NavItemRow
              key={item.id}
              item={item}
              label={t(item.labelKey)}
              upcomingLabel={tCommon('upcoming')}
              isActive={isNavItemActive(pathname, item.href)}
              collapsed={!isDrawer && !isSidebarOpen}
              onNavigate={() => setMobileNavOpen(false)}
            />
          ))}
        </Stack>
      </Stack>

      <Box pt="3" borderTopWidth="1px" borderColor="border.default">
        <AppButton
          size="sm"
          variant="outline"
          fullWidth
          aria-label={tNav('logout')}
          startIcon={<LuLogOut size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />}
          onClick={() => {
            setMobileNavOpen(false);
            setLogoutOpen(true);
          }}
        >
          {isDrawer || isSidebarOpen ? tNav('logout') : ''}
        </AppButton>
      </Box>
    </Stack>
  );

  return (
    <Flex minH="100vh" bg="bg.page" direction="column">
      <SkipToContent targetId="main-content" />

      {/* Desktop + Mobile Top Header */}
      <Box
        as="header"
        bg="bg.surface"
        borderBottomWidth="1px"
        borderColor="border.default"
        position="sticky"
        top="0"
        zIndex="navbar"
      >
        <ResponsiveContainer>
          <Flex minH="64px" alignItems="center" justifyContent="space-between" gap="3" py="2">
            <HStack gap="2.5" minW="0">
              <Box display={{ base: 'inline-flex', lg: 'none' }}>
                <AppIconButton
                  aria-label={tNav('openMenu')}
                  variant="outline"
                  size="sm"
                  onClick={() => setMobileNavOpen(true)}
                  icon={<MenuIcon size={ICON_SIZES.md} strokeWidth={ICON_STROKE_WIDTH} />}
                />
              </Box>
              <Stack gap="0" minW="0">
                <HStack gap="2" flexWrap="wrap">
                  <Text textStyle="heading4" fontWeight="bold" truncate>
                    {APP_CONFIG.shortName} — {roleDisplayName}
                  </Text>
                  <Badge colorPalette="blue" variant="subtle" size="sm">
                    {villageName}
                  </Badge>
                </HStack>
                <Text textStyle="caption" color="fg.muted" display={{ base: 'none', md: 'block' }}>
                  {portalSubtitle}
                </Text>
              </Stack>
            </HStack>

            <HStack gap="2" flexShrink={0}>
              <Box display={{ base: 'none', md: 'block' }}>
                <AccessibilityToolbar showReadAloud={false} size="sm" />
              </Box>
              <NotificationBellButton
                unreadCount={unreadNotifications}
                onClick={() => handleUpcomingNotice(tNav('notifications'))}
              />
              <ProfileMenu
                userName={user?.fullName ?? roleDisplayName}
                roleLabel={roleDisplayName}
                onOpenProfile={() => handleUpcomingNotice(tNav('profile'))}
                onOpenPreferences={() => handleUpcomingNotice(tNav('preferences'))}
                onRequestLogout={() => setLogoutOpen(true)}
              />
            </HStack>
          </Flex>
        </ResponsiveContainer>
      </Box>

      {/* Main Split Body */}
      <Flex flex="1" minW="0">
        <Box
          as="aside"
          display={{ base: 'none', lg: 'block' }}
          w={isSidebarOpen ? '248px' : '72px'}
          flexShrink={0}
          bg="bg.surface"
          borderEndWidth="1px"
          borderColor="border.default"
          p="3"
          transition="width 0.2s ease"
        >
          {sidebarContent(false)}
        </Box>

        <Box className="gpdp-app-bg-host" flex="1" minW="0" py={{ base: 4, md: 6 }}>
          <AppBackground />
          <Box className="gpdp-app-bg-content">
            <ResponsiveContainer>
              <Stack gap="4">
                {breadcrumbs.length > 0 ? <Breadcrumb items={breadcrumbs} /> : null}
                <Box as="main" id="main-content" tabIndex={-1} minW="0">
                  {children}
                </Box>
              </Stack>
            </ResponsiveContainer>
          </Box>
        </Box>
      </Flex>

      {/* Mobile Drawer */}
      <AppDrawer
        open={effectiveMobileNavOpen}
        onOpenChange={setMobileNavOpen}
        placement="start"
        size="xs"
        title={`${APP_CONFIG.shortName} — ${roleDisplayName}`}
        description={villageName}
        closeLabel={tCommon('close')}
      >
        <Stack gap="4">
          <AccessibilityToolbar showReadAloud={false} size="sm" />
          {sidebarContent(true)}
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
