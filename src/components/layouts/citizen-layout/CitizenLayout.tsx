'use client';

import { Badge, Box, chakra, Flex, HStack, SimpleGrid, Stack, Text } from '@chakra-ui/react';
import { Menu as MenuIcon, Phone } from 'lucide-react';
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
import { notify } from '@/components/feedback/toast';
import { AppIconButton } from '@/components/ui/icon-button';
import { APP_CONFIG } from '@/config/app.config';
import { isNavItemActive } from '@/config/navigation.config';
import { ROUTES } from '@/config/routes.config';
import { useAuthStore, useUiStore } from '@/store';
import { ICON_SIZES, ICON_STROKE_WIDTH } from '@/theme';
import { type AppLocale, USER_ROLES } from '@/types';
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

export function CitizenLayout({
  children,
  unreadNotifications = 0,
  onLogout,
}: CitizenLayoutProps) {
  const pathname = usePathname();
  const router = useRouter();
  const locale = useLocale() as AppLocale;
  const t = useTranslations();
  const tApp = useTranslations('app');
  const tAuth = useTranslations('auth');
  const tCommon = useTranslations('common');
  const tNav = useTranslations('navigation');

  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const isMobileNavOpen = useUiStore((state) => state.isMobileNavOpen);
  const setMobileNavOpen = useUiStore((state) => state.setMobileNavOpen);

  const [logoutOpen, setLogoutOpen] = useState(false);

  const village = APP_CONFIG.activeVillage;
  const allCitizenNav = getAllowedNavigation(USER_ROLES.CITIZEN);
  const primaryNav = allCitizenNav.filter((item) => item.primaryNav);

  const handleConfirmLogout = () => {
    logout();
    if (onLogout) {
      onLogout();
      return;
    }
    router.push(ROUTES.AUTH.LOGIN);
  };

  const handleUpcomingNotice = (title: string) => {
    notify.info({
      title,
      description: tCommon('upcoming'),
    });
  };

  return (
    <Flex minH="100vh" direction="column" bg="bg.page" pb={{ base: '68px', lg: '0' }}>
      <SkipToContent targetId="main-content" />

      {/* Top Accessibility Utility Bar (Desktop & Tablet) */}
      <Box
        display={{ base: 'none', md: 'block' }}
        bg="bg.muted"
        borderBottomWidth="1px"
        borderColor="border.default"
      >
        <ResponsiveContainer>
          <Flex minH="44px" alignItems="center" justifyContent="space-between" gap="3" py="1.5">
            <HStack gap="2" flexWrap="wrap">
              <Text textStyle="caption" fontWeight="semibold" color="fg.default">
                {village.name[locale]}
              </Text>
              <Text textStyle="caption" color="fg.muted" aria-hidden="true">
                •
              </Text>
              <Text textStyle="caption" color="fg.muted">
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

      {/* Main Header */}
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
          {/* Desktop Main Nav */}
          <Flex
            display={{ base: 'none', lg: 'flex' }}
            minH="68px"
            alignItems="center"
            justifyContent="space-between"
            gap="4"
            py="2"
          >
            <BrandMark
              title={tApp('name')}
              subtitle={tApp('tagline')}
              href={ROUTES.CITIZEN.ROOT}
            />

            <HStack as="nav" aria-label={tNav('menu')} gap="1" flexWrap="wrap">
              {primaryNav.map((item) => {
                const label = t(item.labelKey);
                const active = isNavItemActive(pathname, item.href);

                if (item.isUpcoming) {
                  return (
                    <Flex
                      key={item.id}
                      role="button"
                      aria-disabled="true"
                      alignItems="center"
                      gap="1.5"
                      px="3"
                      py="2"
                      borderRadius="md"
                      color="fg.muted"
                      opacity={0.78}
                      cursor="not-allowed"
                      title={`${label} — ${tCommon('upcoming')}`}
                    >
                      <Text textStyle="bodySmall" fontWeight="medium">
                        {label}
                      </Text>
                      <Badge size="sm" variant="subtle" colorPalette="gray">
                        {tCommon('upcoming')}
                      </Badge>
                    </Flex>
                  );
                }

                return (
                  <Box
                    key={item.id}
                    asChild
                    px="3"
                    py="2"
                    borderRadius="md"
                    textDecoration="none"
                    fontWeight={active ? 'semibold' : 'medium'}
                    bg={active ? 'primary.50' : 'transparent'}
                    color={active ? 'action.primary' : 'fg.default'}
                    _hover={{ bg: active ? 'primary.100' : 'bg.muted' }}
                    aria-current={active ? 'page' : undefined}
                  >
                    <Link href={item.href}>{label}</Link>
                  </Box>
                );
              })}
            </HStack>

            <HStack gap="2" flexShrink={0}>
              <NotificationBellButton
                unreadCount={unreadNotifications}
                onClick={() => handleUpcomingNotice(tNav('notifications'))}
              />
              <ProfileMenu
                userName={user?.fullName}
                roleLabel={user ? t('citizen.portalTitle') : undefined}
                signInHref={ROUTES.AUTH.LOGIN}
                onOpenProfile={() => handleUpcomingNotice(tNav('profile'))}
                onOpenPreferences={() => handleUpcomingNotice(tNav('preferences'))}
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
              <BrandMark
                title={village.name[locale]}
                href={ROUTES.CITIZEN.ROOT}
                compact
              />
            </HStack>

            <HStack gap="1.5" flexShrink={0}>
              <Box display={{ base: 'block', md: 'none' }}>
                <LanguageSwitcher size="sm" showIcon={false} />
              </Box>
              <NotificationBellButton
                unreadCount={unreadNotifications}
                onClick={() => handleUpcomingNotice(tNav('notifications'))}
              />
              <ProfileMenu
                userName={user?.fullName}
                signInHref={ROUTES.AUTH.LOGIN}
                onOpenProfile={() => handleUpcomingNotice(tNav('profile'))}
                onOpenPreferences={() => handleUpcomingNotice(tNav('preferences'))}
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
      >
        <ResponsiveContainer>
          <Stack gap="6">
            <SimpleGrid columns={{ base: 1, md: 3 }} gap="6">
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
                  <Text textStyle="bodySmall" color="fg.muted">
                    {tNav('faq')} ({tCommon('upcoming')})
                  </Text>
                  <Text textStyle="bodySmall" color="fg.muted">
                    {tCommon('help')} ({tCommon('upcoming')})
                  </Text>
                  <Text textStyle="bodySmall" color="fg.muted">
                    {tCommon('privacy')}
                  </Text>
                </Stack>
              </Stack>

              <Stack gap="2">
                <Text textStyle="label" fontWeight="semibold">
                  {tNav('emergencyHelplines')}
                </Text>
                <Stack gap="1.5">
                  {APP_CONFIG.emergencyContacts.map((contact) => (
                    <HStack key={contact.id} gap="2" justifyContent="space-between">
                      <HStack gap="1.5" color="fg.muted">
                        <Phone size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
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

      {/* Mobile Bottom Navigation Bar */}
      <Flex
        as="nav"
        aria-label={tNav('menu')}
        display={{ base: 'flex', lg: 'none' }}
        position="fixed"
        bottom="0"
        insetInline="0"
        minH="60px"
        bg="bg.surface"
        borderTopWidth="1px"
        borderColor="border.default"
        px="2"
        py="1"
        alignItems="center"
        justifyContent="space-around"
        zIndex="sticky"
      >
        <Box
          asChild
          display="flex"
          flexDirection="column"
          alignItems="center"
          px="3"
          py="1.5"
          borderRadius="md"
          textDecoration="none"
          color={isNavItemActive(pathname, ROUTES.CITIZEN.ROOT) ? 'action.primary' : 'fg.default'}
        >
          <Link href={ROUTES.CITIZEN.ROOT}>
            <Text textStyle="caption" fontWeight="semibold">
              {tNav('home')}
            </Text>
          </Link>
        </Box>
        <chakra.button
          type="button"
          onClick={() => handleUpcomingNotice(tNav('notices'))}
          px="3"
          py="1.5"
          color="fg.muted"
        >
          <Text textStyle="caption">{tNav('notices')}</Text>
        </chakra.button>
        <chakra.button
          type="button"
          onClick={() => handleUpcomingNotice(tNav('schemes'))}
          px="3"
          py="1.5"
          color="fg.muted"
        >
          <Text textStyle="caption">{tNav('schemes')}</Text>
        </chakra.button>
        <chakra.button
          type="button"
          onClick={() => setMobileNavOpen(true)}
          px="3"
          py="1.5"
          color="action.primary"
        >
          <Text textStyle="caption" fontWeight="semibold">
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
