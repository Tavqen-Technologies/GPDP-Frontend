import { Box, Flex, HStack, Stack, Text } from '@chakra-ui/react';
import { LuMenu as MenuIcon } from 'react-icons/lu';
import { Link } from 'react-router-dom';
import { FontSizeControl, LanguageSwitcher } from '@/components/accessibility';
import { BrandLogo } from '@/components/common/BrandLogo';
import { ResponsiveContainer } from '@/components/common/responsive-container';
import { ROUTES } from '@/config/routes.config';
import { useLocale, useTranslations } from '@/i18n/I18nContext';
import { ICON_SIZES, ICON_STROKE_WIDTH } from '@/theme';
import type { AppLocale, MockUser, RoleNavigationItem, VillageContext } from '@/types';
import { NotificationBellButton, ProfileMenu } from '../shared/LayoutControls';
import { CitizenNavbar } from './CitizenNavbar';

export interface CitizenHeaderProps {
  village: VillageContext;
  navItems: readonly RoleNavigationItem[];
  pathname: string;
  user: MockUser | null;
  unreadCount: number;
  onOpenMobileMenu: () => void;
  onOpenProfile: () => void;
  onOpenPreferences: () => void;
  onRequestLogout: () => void;
}

/**
 * Shared two-row Citizen Header & Navigation Bar.
 * - Top 3px tricolor decorative bar (saffron / white / green)
 * - Row 1: GPDP logo, title, subtitle & dynamic Panchayat context | A-/A/A+, language switcher, notifications, profile/login
 * - Row 2: Centered horizontal main navigation with saffron-green active underline
 * - Mobile: Compact single bar with accessible hamburger menu and essential controls
 */
export function CitizenHeader({
  village,
  navItems,
  pathname,
  user,
  unreadCount,
  onOpenMobileMenu,
  onOpenProfile,
  onOpenPreferences,
  onRequestLogout,
}: CitizenHeaderProps) {
  const locale = useLocale() as AppLocale;
  const t = useTranslations();
  const tApp = useTranslations('app');
  const tNav = useTranslations('navigation');

  const avatarUrl =
    user?.avatarUrl ??
    (user as (MockUser & { profileImageUrl?: string | null }) | null)?.profileImageUrl;

  return (
    <Box
      as="header"
      bg="#FFFFFF"
      borderBottomWidth="1px"
      borderColor="#E2E8F0"
      boxShadow="0 2px 6px rgba(18, 54, 91, 0.05)"
      position="sticky"
      top="0"
      zIndex="sticky"
    >
      {/* Top 3px Tricolor Border */}
      <Box
        h="3px"
        w="full"
        aria-hidden="true"
        style={{
          background:
            'linear-gradient(90deg, #E87919 0%, #E87919 33.33%, #FFFFFF 33.33%, #FFFFFF 66.66%, #27833B 66.66%, #27833B 100%)',
        }}
      />

      {/* Row 1: Desktop Branding & User Controls */}
      <Box display={{ base: 'none', lg: 'block' }} bg="#FFFFFF">
        <ResponsiveContainer py={0}>
          <Flex
            minH="68px"
            alignItems="center"
            justifyContent="space-between"
            gap="4"
            py="2"
            flexWrap="nowrap"
          >
            {/* Left: Original GPDP Logo + Heading + Subtitle + Panchayat Location */}
            <Box
              asChild
              display="inline-flex"
              alignItems="center"
              gap="3"
              textDecoration="none"
              minW="0"
              flexShrink={1}
              _focusVisible={{
                outline: '2px solid #12365B',
                outlineOffset: '3px',
                borderRadius: '6px',
              }}
            >
              <Link to={ROUTES.CITIZEN.ROOT}>
                <BrandLogo size="42px" borderRadius="lg" decorative />
                <Stack gap="0" minW="0">
                  <Text
                    fontSize={{ lg: '1.05rem', xl: '1.15rem' }}
                    fontWeight="800"
                    color="#12365B"
                    lineHeight="1.25"
                    whiteSpace="nowrap"
                    truncate
                  >
                    {tApp('name')}
                  </Text>
                  <HStack gap="2" alignItems="center" flexWrap="nowrap" minW="0">
                    <Text
                      fontSize="0.75rem"
                      fontWeight="500"
                      color="#667085"
                      lineHeight="1.35"
                      whiteSpace="nowrap"
                      truncate
                    >
                      {tApp('tagline')}
                    </Text>
                    <Text color="#CBD5E1" fontSize="0.75rem" aria-hidden="true">
                      •
                    </Text>
                    <Text
                      fontSize="0.75rem"
                      fontWeight="600"
                      color="#27833B"
                      lineHeight="1.35"
                      whiteSpace="nowrap"
                      truncate
                    >
                      {village.name[locale]}, {village.district[locale]}, {village.state[locale]}
                    </Text>
                  </HStack>
                </Stack>
              </Link>
            </Box>

            {/* Right: Accessibility Font Controls + Language Switcher + Notifications + Profile/Login */}
            <HStack gap="2.5" flexShrink={0} flexWrap="nowrap">
              <FontSizeControl size="sm" />
              <LanguageSwitcher size="sm" showIcon={false} shortLabels />
              {user ? (
                <NotificationBellButton
                  unreadCount={unreadCount}
                  href={ROUTES.CITIZEN.NOTIFICATIONS}
                />
              ) : null}
              <ProfileMenu
                portalTheme="citizen"
                userName={user?.fullName}
                userAvatarUrl={avatarUrl}
                roleLabel={user ? t('citizen.portalTitle') : undefined}
                signInHref={ROUTES.AUTH.LOGIN}
                onOpenProfile={onOpenProfile}
                onOpenPreferences={onOpenPreferences}
                onRequestLogout={onRequestLogout}
              />
            </HStack>
          </Flex>
        </ResponsiveContainer>
      </Box>

      {/* Row 2: Desktop Centered Main Navigation */}
      <CitizenNavbar items={navItems} pathname={pathname} />

      {/* Mobile & Tablet Single-Row Compact Header */}
      <Box display={{ base: 'block', lg: 'none' }} bg="#FFFFFF">
        <ResponsiveContainer py={0}>
          <Flex
            minH={{ base: '60px', md: '66px' }}
            alignItems="center"
            justifyContent="space-between"
            gap="2"
            py="2"
            flexWrap="nowrap"
          >
            <HStack gap="2" minW="0" flex="1">
              <Box
                asChild
                display="inline-flex"
                alignItems="center"
                justifyContent="center"
                w="36px"
                h="36px"
                flexShrink={0}
                borderRadius="8px"
                bg="#FFFFFF"
                borderWidth="1px"
                borderColor="#E2E8F0"
                color="#12365B"
                cursor="pointer"
                transition="background-color 150ms ease, border-color 150ms ease"
                _hover={{ bg: '#FFF3E5', borderColor: '#E87919', color: '#E87919' }}
                _focusVisible={{ outline: '2px solid #12365B', outlineOffset: '2px' }}
              >
                <button
                  type="button"
                  aria-label={tNav('openMenu')}
                  onClick={onOpenMobileMenu}
                >
                  <MenuIcon
                    size={ICON_SIZES.md}
                    strokeWidth={ICON_STROKE_WIDTH}
                    aria-hidden="true"
                  />
                </button>
              </Box>

              <Box
                asChild
                display="inline-flex"
                alignItems="center"
                gap="2"
                textDecoration="none"
                minW="0"
              >
                <Link to={ROUTES.CITIZEN.ROOT}>
                  <BrandLogo size="34px" borderRadius="lg" decorative />
                  <Stack gap="0" minW="0">
                    <Text
                      display={{ base: 'block', sm: 'none' }}
                      fontSize="0.9375rem"
                      fontWeight="800"
                      color="#12365B"
                      lineHeight="1.2"
                      truncate
                    >
                      {tApp('shortName')}
                    </Text>
                    <Text
                      display={{ base: 'none', sm: 'block' }}
                      fontSize="0.96875rem"
                      fontWeight="800"
                      color="#12365B"
                      lineHeight="1.2"
                      truncate
                    >
                      {tApp('name')}
                    </Text>
                    <Text
                      display={{ base: 'none', sm: 'block' }}
                      fontSize="0.6875rem"
                      fontWeight="600"
                      color="#27833B"
                      lineHeight="1.25"
                      truncate
                    >
                      {village.name[locale]}, {village.district[locale]}
                    </Text>
                  </Stack>
                </Link>
              </Box>
            </HStack>

            <HStack gap="1.5" flexShrink={0} flexWrap="nowrap">
              <Box display={{ base: 'none', md: 'block' }}>
                <FontSizeControl size="sm" />
              </Box>
              <LanguageSwitcher size="sm" showIcon={false} shortLabels />
              {user ? (
                <NotificationBellButton
                  unreadCount={unreadCount}
                  href={ROUTES.CITIZEN.NOTIFICATIONS}
                />
              ) : null}
              <ProfileMenu
                portalTheme="citizen"
                userName={user?.fullName}
                userAvatarUrl={avatarUrl}
                roleLabel={user ? t('citizen.portalTitle') : undefined}
                signInHref={ROUTES.AUTH.LOGIN}
                onOpenProfile={onOpenProfile}
                onOpenPreferences={onOpenPreferences}
                onRequestLogout={onRequestLogout}
              />
            </HStack>
          </Flex>
        </ResponsiveContainer>
      </Box>
    </Box>
  );
}
