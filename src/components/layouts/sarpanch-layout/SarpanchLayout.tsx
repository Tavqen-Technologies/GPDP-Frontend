import { Badge, Box, Flex, HStack, Stack, Text, Tooltip } from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import { LuChartBar, LuBell, LuClipboardCheck, LuFileCheck, LuFileText, LuSquareCheck, LuFileWarning, LuHammer, LuLayoutDashboard, LuLogOut, LuMapPin, LuMegaphone, LuMenu as MenuIcon, LuPanelLeftClose, LuPanelLeftOpen, LuUser, LuUsers, LuWallet } from 'react-icons/lu';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useLocale, useTranslations } from '@/i18n/I18nContext';
import { type ReactNode, useEffect, useRef, useState } from 'react';
import { FontSizeControl, LanguageSwitcher, SkipToContent } from '@/components/accessibility';
import { AppBackground } from '@/components/common/AppBackground';
import { BrandLogo } from '@/components/common/BrandLogo';
import { ConfirmDialog } from '@/components/feedback/confirm-dialog';
import { AppDrawer } from '@/components/feedback/drawer';
import { APP_CONFIG } from '@/config/app.config';
import { ROUTES } from '@/config/routes.config';
import { sarpanchService } from '@/features/sarpanch/services/sarpanch.service';
import { API_ENDPOINTS } from '@/services/api/endpoints';
import { apiPost } from '@/services/api/request';
import { QUERY_KEYS } from '@/lib/query-keys';
import { useMobileNavDrawerSync } from '@/hooks';
import { useAuthQueryReady } from '@/hooks/useAuth';
import { useAuthStore, useUiStore } from '@/store';
import { ICON_SIZES, ICON_STROKE_WIDTH, JIVNARA_SHADOWS, TRANSLUCENT_SURFACES } from '@/theme';
import type { AppLocale } from '@/types';
import { getGpdpIconMeta } from '@/config/icon.config';
import { NotificationBellButton, ProfileMenu } from '../shared/LayoutControls';

interface SarpanchNavItem {
  id: string;
  href: string;
  labelHi: string;
  labelEn: string;
  icon: typeof LuLayoutDashboard;
}

const SARPANCH_SIDEBAR_ITEMS: readonly SarpanchNavItem[] = [
  {
    id: 'dashboard',
    href: ROUTES.SARPANCH.DASHBOARD,
    labelHi: 'डैशबोर्ड',
    labelEn: 'Dashboard',
    icon: LuLayoutDashboard,
  },
  {
    id: 'wards',
    href: ROUTES.SARPANCH.WARDS,
    labelHi: 'वार्ड समीक्षा',
    labelEn: 'Ward Review',
    icon: LuMapPin,
  },
  {
    id: 'approvals',
    href: ROUTES.SARPANCH.APPROVALS,
    labelHi: 'अनुमोदन',
    labelEn: 'Approvals',
    icon: LuSquareCheck,
  },
  {
    id: 'complaints',
    href: ROUTES.SARPANCH.COMPLAINTS,
    labelHi: 'शिकायतें',
    labelEn: 'Complaints',
    icon: LuFileWarning,
  },
  {
    id: 'projects',
    href: ROUTES.SARPANCH.PROJECTS,
    labelHi: 'विकास कार्य',
    labelEn: 'Development Works',
    icon: LuHammer,
  },
  {
    id: 'labours',
    href: ROUTES.SARPANCH.LABOURS,
    labelHi: 'श्रमिक अवलोकन',
    labelEn: 'Labour Overview',
    icon: LuUsers,
  },
  {
    id: 'attendance',
    href: ROUTES.SARPANCH.ATTENDANCE,
    labelHi: 'उपस्थिति रिपोर्ट',
    labelEn: 'Attendance Reports',
    icon: LuClipboardCheck,
  },
  {
    id: 'worksite-monitoring',
    href: ROUTES.SARPANCH.WORKSITE_MONITORING,
    labelHi: 'कार्यस्थल निगरानी',
    labelEn: 'Worksite Monitoring',
    icon: LuHammer,
  },
  {
    id: 'labour-documents',
    href: ROUTES.SARPANCH.LABOUR_DOCUMENTS,
    labelHi: 'श्रमिक दस्तावेज़',
    labelEn: 'Labour Document Status',
    icon: LuFileText,
  },
  {
    id: 'work-reports',
    href: ROUTES.SARPANCH.WORK_REPORTS,
    labelHi: 'दैनिक कार्य रिपोर्ट',
    labelEn: 'Daily Work Reports',
    icon: LuFileCheck,
  },
  {
    id: 'budget',
    href: ROUTES.SARPANCH.BUDGET,
    labelHi: 'बजट समीक्षा',
    labelEn: 'Budget Review',
    icon: LuWallet,
  },
  {
    id: 'gram-sabha',
    href: ROUTES.SARPANCH.GRAM_SABHA,
    labelHi: 'ग्राम सभा',
    labelEn: 'Gram Sabha',
    icon: LuUsers,
  },
  {
    id: 'notices',
    href: ROUTES.SARPANCH.NOTICES,
    labelHi: 'सूचना समीक्षा',
    labelEn: 'Notice Review',
    icon: LuMegaphone,
  },
  {
    id: 'reports',
    href: ROUTES.SARPANCH.REPORTS,
    labelHi: 'रिपोर्ट',
    labelEn: 'Reports',
    icon: LuChartBar,
  },
  {
    id: 'users',
    href: ROUTES.SARPANCH.USERS,
    labelHi: 'खाता प्रबंधन',
    labelEn: 'User Management',
    icon: LuUsers,
  },
  {
    id: 'notifications',
    href: ROUTES.SARPANCH.NOTIFICATIONS,
    labelHi: 'अधिसूचनाएँ',
    labelEn: 'Notifications',
    icon: LuBell,
  },
  {
    id: 'profile',
    href: ROUTES.SARPANCH.PROFILE,
    labelHi: 'मेरी प्रोफ़ाइल',
    labelEn: 'My Profile',
    icon: LuUser,
  },
];

function isSarpanchRouteActive(pathname: string, href: string): boolean {
  if (href === ROUTES.SARPANCH.DASHBOARD) {
    return pathname === ROUTES.SARPANCH.DASHBOARD;
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

function getActiveModuleMeta(pathname: string, locale: AppLocale) {
  if (pathname.startsWith(ROUTES.SARPANCH.SETTINGS)) {
    return {
      title: locale === 'hi' ? 'पोर्टल प्राथमिकताएँ' : 'Portal Preferences',
      crumb: locale === 'hi' ? 'सेटिंग्स' : 'Settings',
    };
  }
  const match = SARPANCH_SIDEBAR_ITEMS.find((item) => isSarpanchRouteActive(pathname, item.href));
  if (!match) {
    return {
      title: locale === 'hi' ? 'गाँव का अवलोकन' : 'Village Overview',
      crumb: locale === 'hi' ? 'डैशबोर्ड' : 'Dashboard',
    };
  }
  if (match.id === 'dashboard') {
    return {
      title: locale === 'hi' ? 'गाँव का अवलोकन' : 'Village Overview',
      crumb: locale === 'hi' ? 'डैशबोर्ड' : 'Dashboard',
    };
  }
  return {
    title: locale === 'hi' ? match.labelHi : match.labelEn,
    crumb: locale === 'hi' ? match.labelHi : match.labelEn,
  };
}

export interface SarpanchLayoutProps {
  children?: ReactNode;
}

/**
 * Fixed Viewport Sarpanch Dashboard Layout (100dvh):
 * - Left Fixed Sidebar (246px expanded / 72px collapsed)
 * - Fixed Top White Navbar (70px desktop / 60px mobile)
 * - Independently Scrollable Main Content with auto scroll-to-top on route transitions
 * - Mobile Drawer + Safe-Area Mobile Bottom Navigation
 * - Light Sky Blue, Lavender & Peach Citizen Portal Pastel Theme
 */
export function SarpanchLayout({ children }: SarpanchLayoutProps) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const locale = useLocale() as AppLocale;
  const tApp = useTranslations('app');
  const tAuth = useTranslations('auth');
  const tCommon = useTranslations('common');
  const tNav = useTranslations('navigation');

  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const isSidebarOpen = useUiStore((state) => state.isSidebarOpen);
  const toggleSidebar = useUiStore((state) => state.toggleSidebar);
  const isMobileNavOpen = useUiStore((state) => state.isMobileNavOpen);
  const setMobileNavOpen = useUiStore((state) => state.setMobileNavOpen);
  const { isProtectedReady } = useAuthQueryReady();

  const [logoutOpen, setLogoutOpen] = useState(false);
  const mainScrollRef = useRef<HTMLDivElement | null>(null);
  const { effectiveMobileNavOpen, triggerRef: mobileMenuTriggerRef } = useMobileNavDrawerSync(
    pathname,
    isMobileNavOpen,
    setMobileNavOpen,
  );

  // Reset scroll ONLY when switching between dashboard routes (not filter/state changes)
  useEffect(() => {
    if (mainScrollRef.current) {
      mainScrollRef.current.scrollTop = 0;
    }
  }, [pathname]);

  const notifQuery = useQuery({
    queryKey: QUERY_KEYS.userScoped.sarpanchNotifications('SUMMARY'),
    queryFn: () => sarpanchService.getNotifications('ALL'),
    enabled: isProtectedReady,
    staleTime: 60_000,
  });

  const profileQuery = useQuery({
    queryKey: QUERY_KEYS.userScoped.sarpanchProfile(user?.id ?? 'active'),
    queryFn: () => sarpanchService.getProfile(),
    enabled: isProtectedReady,
    staleTime: 60_000,
  });

  const unreadCount = notifQuery.data?.unreadCount ?? 3;
  const village = APP_CONFIG.activeVillage;
  const currentYear = new Date().getFullYear();
  const activeMeta = getActiveModuleMeta(pathname, locale);

  const handleConfirmLogout = () => {
    void apiPost(API_ENDPOINTS.AUTH.LOGOUT).catch(() => undefined);
    navigate(ROUTES.AUTH.LOGIN, { replace: true });
    logout();
  };

  const renderSidebarLinks = (collapsed: boolean, onNavigate?: () => void) => (
    <Stack gap="1.5">
      {SARPANCH_SIDEBAR_ITEMS.map((item) => {
        const IconComp = item.icon;
        const active = isSarpanchRouteActive(pathname, item.href);
        const label = locale === 'hi' ? item.labelHi : item.labelEn;

        const linkElement = (
          <Box
            key={item.id}
            asChild
            display="flex"
            alignItems="center"
            justifyContent={collapsed ? 'center' : 'flex-start'}
            gap="3"
            px={collapsed ? '0' : '4'}
            py="2.5"
            minH="44px"
            borderRadius="12px"
            borderLeftWidth={active && !collapsed ? '3px' : '0px'}
            borderLeftColor="#E65100"
            bg={active ? '#FFF2E6' : 'transparent'}
            color={active ? '#E65100' : '#0F3D6E'}
            fontWeight={active ? '700' : '500'}
            fontSize="0.9375rem"
            textDecoration="none"
            transition="background 150ms ease, color 150ms ease"
            _hover={{ bg: active ? '#FFF2E6' : '#EBF2F9', color: active ? '#E65100' : '#0F3D6E' }}
            aria-current={active ? 'page' : undefined}
          >
            <Link to={item.href} onClick={onNavigate} title={collapsed ? label : undefined}>
              <Box
                color={active ? '#E65100' : '#0F3D6E'}
                flexShrink={0}
                display="inline-flex"
                alignItems="center"
              >
                <IconComp size={20} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
              </Box>
              {!collapsed ? (
                <Text
                  lineHeight="1.55"
                  pt="1px"
                  whiteSpace="nowrap"
                  overflow="hidden"
                  textOverflow="ellipsis"
                >
                  {label}
                </Text>
              ) : null}
            </Link>
          </Box>
        );

        if (!collapsed) {
          return linkElement;
        }

        return (
          <Tooltip.Root
            key={item.id}
            positioning={{ placement: 'right' }}
            openDelay={150}
            closeDelay={80}
          >
            <Tooltip.Trigger asChild>{linkElement}</Tooltip.Trigger>
            <Tooltip.Positioner>
              <Tooltip.Content
                bg="#0F3D6E"
                color="#FFFFFF"
                px="3"
                py="1.5"
                borderRadius="8px"
                fontSize="0.8125rem"
                fontWeight="600"
              >
                {label}
              </Tooltip.Content>
            </Tooltip.Positioner>
          </Tooltip.Root>
        );
      })}
    </Stack>
  );

  const renderLogoutButton = (collapsed: boolean, onNavigate?: () => void) => {
    const logoutBtn = (
      <Box
        asChild
        display="flex"
        alignItems="center"
        justifyContent={collapsed ? 'center' : 'flex-start'}
        gap="3"
        px={collapsed ? '0' : '4'}
        py="2.5"
        minH="44px"
        borderRadius="8px"
        bg="transparent"
        color="#B91C1C"
        fontWeight="600"
        fontSize="0.9375rem"
        cursor="pointer"
        w="full"
        transition="background 150ms ease"
        _hover={{ bg: '#FEE2E2' }}
      >
        <button
          type="button"
          title={collapsed ? tNav('logout') : undefined}
          onClick={() => {
            onNavigate?.();
            setLogoutOpen(true);
          }}
        >
          <LuLogOut size={20} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
          {!collapsed ? <span>{tNav('logout')}</span> : null}
        </button>
      </Box>
    );

    if (!collapsed) return logoutBtn;

    return (
      <Tooltip.Root positioning={{ placement: 'right' }} openDelay={150} closeDelay={80}>
        <Tooltip.Trigger asChild>{logoutBtn}</Tooltip.Trigger>
        <Tooltip.Positioner>
          <Tooltip.Content
            bg="#0F3D6E"
            color="#FFFFFF"
            px="3"
            py="1.5"
            borderRadius="8px"
            fontSize="0.8125rem"
            fontWeight="600"
          >
            {tNav('logout')}
          </Tooltip.Content>
        </Tooltip.Positioner>
      </Tooltip.Root>
    );
  };

  return (
    <Flex
      h="100dvh"
      w="full"
      overflow="hidden"
      direction={{ base: 'column', lg: 'row' }}
      bg="#FDFBF7"
      data-portal="sarpanch"
    >
      <SkipToContent targetId="main-content" />

      {/* 1. FIXED LEFT SIDEBAR (Desktop 1024px+) */}
      <Flex
        as="aside"
        display={{ base: 'none', lg: 'flex' }}
        direction="column"
        h="100dvh"
        w={isSidebarOpen ? '248px' : '72px'}
        flexShrink={0}
        position="relative"
        zIndex="sidebar"
        bg="#FFFFFF"
        borderRightWidth="1px"
        borderColor="#E7EDF3"
        overflow="hidden"
        transition="width 180ms ease"
        className="no-print"
      >
        {/* Sidebar Brand Top Header (matches 70px Navbar Height) */}
        <Flex
          h="70px"
          flexShrink={0}
          px={isSidebarOpen ? '4' : '2'}
          alignItems="center"
          justifyContent={isSidebarOpen ? 'flex-start' : 'center'}
          borderBottomWidth="1px"
          borderColor="#E7EDF3"
        >
          <Box
            asChild
            display="inline-flex"
            alignItems="center"
            gap="2.5"
            textDecoration="none"
            minW="0"
          >
            <Link to={ROUTES.SARPANCH.DASHBOARD}>
              <BrandLogo
                size="38px"
                borderRadius="12px"
                borderColor="#DCE5EE"
                decorative
              />
              {isSidebarOpen ? (
                <Stack gap="0" minW="0">
                  <Text
                    fontSize="0.9375rem"
                    fontWeight="700"
                    color="#111827"
                    lineHeight="1.35"
                    whiteSpace="nowrap"
                    overflow="hidden"
                    textOverflow="ellipsis"
                  >
                    {tApp('shortName')} • {locale === 'hi' ? 'सरपंच' : 'Sarpanch'}
                  </Text>
                  <Text
                    fontSize="0.75rem"
                    color="#64748B"
                    lineHeight="1.35"
                    whiteSpace="nowrap"
                    overflow="hidden"
                    textOverflow="ellipsis"
                  >
                    {village.name[locale]}
                  </Text>
                </Stack>
              ) : null}
            </Link>
          </Box>
        </Flex>

        {/* Scrollable Navigation Region (scrolls internally only when links exceed height) */}
        <Box
          as="nav"
          aria-label={locale === 'hi' ? 'सरपंच पोर्टल साइडबार' : 'Sarpanch Sidebar Navigation'}
          flex="1"
          minH="0"
          overflowY="auto"
          px={isSidebarOpen ? '3' : '2'}
          py="3"
        >
          {isSidebarOpen ? (
            <Box
              px="3"
              py="2"
              mb="3"
              borderRadius="12px"
              bg="#EBF2F9"
              borderWidth="1px"
              borderColor="#E7EDF3"
            >
              <Text fontSize="0.8125rem" fontWeight="700" color="#111827" truncate>
                {village.name[locale]}
              </Text>
              <Text fontSize="0.75rem" color="#64748B" truncate>
                {village.district[locale]}, {village.state[locale]}
              </Text>
            </Box>
          ) : null}

          {renderSidebarLinks(!isSidebarOpen)}
        </Box>

        {/* Pinned Bottom Logout Section */}
        <Box
          flexShrink={0}
          borderTopWidth="1px"
          borderColor="#E4EAF5"
          p={isSidebarOpen ? '3' : '2'}
          bg="#FFFFFF"
        >
          {renderLogoutButton(!isSidebarOpen)}
        </Box>
      </Flex>

      {/* 2. RIGHT CONTENT WRAPPER (Fixed Navbar + Scrollable Main Area) */}
      <Flex direction="column" flex="1" minW="0" minH="0" overflow="hidden">
        {/* Fixed Top Navbar */}
        <Box
          as="header"
          flexShrink={0}
          bg="#FFFFFF"
          borderBottomWidth="1px"
          borderColor="#E7EDF3"
          boxShadow={JIVNARA_SHADOWS.searchAndButton}
          zIndex="navbar"
          className="no-print"
        >
          <Flex
            w="full"
            h={{ base: '60px', lg: '70px' }}
            px={{ base: '16px', md: '20px', lg: '24px' }}
            alignItems="center"
            justifyContent="space-between"
            gap="3"
          >
            {/* Navbar Left: Toggle + Active Title & Breadcrumb */}
            <HStack gap="3" minW="0" flex="1">
              <Box
                asChild
                display={{ base: 'inline-flex', lg: 'none' }}
                alignItems="center"
                justifyContent="center"
                w="36px"
                h="36px"
                borderRadius="12px"
                bg="#EBF2F9"
                borderWidth="1px"
                borderColor="#DCE5EE"
                color="#0F3D6E"
                cursor="pointer"
                flexShrink={0}
              >
                <button
                  ref={mobileMenuTriggerRef}
                  type="button"
                  aria-label={tNav('openMenu')}
                  aria-expanded={effectiveMobileNavOpen}
                  onClick={() => setMobileNavOpen(true)}
                >
                  <MenuIcon size={ICON_SIZES.md} strokeWidth={ICON_STROKE_WIDTH} />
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
                bg="#EBF2F9"
                borderWidth="1px"
                borderColor="#DCE5EE"
                color="#0F3D6E"
                cursor="pointer"
                flexShrink={0}
                _hover={{ bg: '#EBF2F9' }}
              >
                <button
                  type="button"
                  aria-label={isSidebarOpen ? tNav('collapseSidebar') : tNav('expandSidebar')}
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
                <Text
                  display={{ base: 'none', sm: 'block' }}
                  fontSize="0.75rem"
                  fontWeight="700"
                  color="#E65100"
                  lineHeight="1.3"
                  whiteSpace="nowrap"
                  overflow="hidden"
                  textOverflow="ellipsis"
                >
                  GPDP / {activeMeta.crumb}
                </Text>
                <Text
                  fontSize={{ base: '1rem', md: '1.125rem' }}
                  fontWeight="700"
                  color="#0F3D6E"
                  lineHeight="1.4"
                  pt="1px"
                  whiteSpace="nowrap"
                  overflow="hidden"
                  textOverflow="ellipsis"
                >
                  {activeMeta.title}
                </Text>
              </Stack>
            </HStack>

            {/* Navbar Right: Language + Font Size + Bell + Badge + Profile Avatar */}
            <HStack gap={{ base: '2', md: '3' }} flexShrink={0}>
              <Box display={{ base: 'none', md: 'block' }}>
                <FontSizeControl size="sm" />
              </Box>
              <LanguageSwitcher size="sm" showIcon={false} shortLabels />
              <NotificationBellButton
                unreadCount={unreadCount}
                href={ROUTES.SARPANCH.NOTIFICATIONS}
              />
              <Badge
                display={{ base: 'none', xl: 'inline-flex' }}
                bg="#FFF2E6"
                color="#E65100"
                borderWidth="1px"
                borderColor="#F5C496"
                borderRadius="full"
                px="3"
                py="1"
                fontSize="0.75rem"
                fontWeight="700"
              >
                {locale === 'hi' ? 'सरपंच' : 'Sarpanch'}
              </Badge>
              <ProfileMenu
                portalTheme="citizen"
                userName={user?.fullName ?? 'कमला देवी उइके'}
                userAvatarUrl={
                  profileQuery.data !== undefined
                    ? profileQuery.data.profileImageUrl
                    : user?.avatarUrl
                }
                roleLabel={locale === 'hi' ? 'सरपंच पोर्टल' : 'Sarpanch Portal'}
                onOpenProfile={() => navigate(ROUTES.SARPANCH.PROFILE)}
                onOpenPreferences={() => navigate(ROUTES.SARPANCH.SETTINGS)}
                onRequestLogout={() => setLogoutOpen(true)}
              />
            </HStack>
          </Flex>
        </Box>

        {/* 3. INDEPENDENTLY SCROLLABLE MAIN CONTENT AREA */}
        <Box
          ref={mainScrollRef}
          as="main"
          id="main-content"
          tabIndex={-1}
          flex="1"
          minH="0"
          minW="0"
          overflowY="auto"
          overflowX="hidden"
          display="flex"
          flexDirection="column"
        >
          <Box
            className="gpdp-app-bg-host"
            w="full"
            flex="1"
            display="flex"
            flexDirection="column"
          >
            <AppBackground />
            <Box
              className="gpdp-app-bg-content"
              w="full"
              flex="1"
              px={{ base: '16px', md: '20px', lg: '28px' }}
              py={{ base: '16px', md: '20px', lg: '24px' }}
            >
              {children ?? <Outlet />}
            </Box>
          </Box>

          {/* Footer inside scrollable main content area (pushes to bottom on short pages) */}
          <Box
            as="footer"
            mt="auto"
            borderTopWidth="1px"
            borderColor="#DCE5EE"
            bg="#EBF2F9"
            color="#64748B"
            px={{ base: '16px', md: '20px', lg: '28px' }}
            py="3.5"
            className="no-print"
          >
            <Flex
              direction={{ base: 'column', sm: 'row' }}
              justifyContent="space-between"
              alignItems={{ base: 'flex-start', sm: 'center' }}
              gap="2"
            >
              <Text fontSize="0.8125rem" fontWeight="700" color="#111827">
                © {currentYear} GPDP | {locale === 'hi' ? 'सरपंच पोर्टल' : 'Sarpanch Portal'}
              </Text>
              <Text fontSize="0.8125rem" color="#64748B">
                Developed by{' '}
                <Box
                  asChild
                  color="#0F3D6E"
                  fontWeight="700"
                  textDecoration="none"
                  _hover={{ textDecoration: 'underline' }}
                >
                  <a href={APP_CONFIG.vendorUrl} target="_blank" rel="noopener noreferrer">
                    {APP_CONFIG.vendor}
                  </a>
                </Box>
              </Text>
            </Flex>
          </Box>
        </Box>
      </Flex>

      {/* Mobile & Tablet 5-Item Bottom Navigation (flexShrink=0 prevents content overlap) */}
      <Flex
        as="nav"
        aria-label={locale === 'hi' ? 'सरपंच मोबाइल नेविगेशन' : 'Sarpanch Mobile Navigation'}
        display={{ base: 'flex', lg: 'none' }}
        flexShrink={0}
        minH="60px"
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
        {[
          {
            href: ROUTES.SARPANCH.DASHBOARD,
            label: locale === 'hi' ? 'होम' : 'Home',
            icon: getGpdpIconMeta('dashboard').icon,
          },
          {
            href: ROUTES.SARPANCH.APPROVALS,
            label: locale === 'hi' ? 'अनुमोदन' : 'Approvals',
            icon: getGpdpIconMeta('approvals').icon,
          },
          {
            href: ROUTES.SARPANCH.COMPLAINTS,
            label: locale === 'hi' ? 'शिकायतें' : 'Complaints',
            icon: getGpdpIconMeta('complaints').icon,
          },
          {
            href: ROUTES.SARPANCH.NOTIFICATIONS,
            label: locale === 'hi' ? 'सूचनाएँ' : 'Alerts',
            icon: getGpdpIconMeta('notifications').icon,
          },
        ].map((navItem) => {
          const active = isSarpanchRouteActive(pathname, navItem.href);
          const IconComp = navItem.icon;
          return (
            <Box
              key={navItem.href}
              asChild
              display="flex"
              flexDirection="column"
              alignItems="center"
              justifyContent="center"
              gap="0.5"
              minH="11"
              minW="14"
              px="2.5"
              py="1"
              borderRadius="12px"
              textDecoration="none"
              bg={active ? '#FFF2E6' : 'transparent'}
              color={active ? '#E65100' : '#0F3D6E'}
            >
              <Link to={navItem.href}>
                <IconComp size={18} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
                <Text fontSize="xs" fontWeight={active ? 'semibold' : 'medium'} lineHeight="1.3">
                  {navItem.label}
                </Text>
              </Link>
            </Box>
          );
        })}

        <Box
          asChild
          display="flex"
          flexDirection="column"
          alignItems="center"
          justifyContent="center"
          gap="0.5"
          minH="11"
          minW="14"
          px="2"
          py="1"
          borderRadius="8px"
          bg="transparent"
          color="#64748B"
          cursor="pointer"
        >
          <button type="button" onClick={() => setMobileNavOpen(true)}>
            <MenuIcon size={18} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
            <Text fontSize="xs" fontWeight="medium" lineHeight="1.3">
              {locale === 'hi' ? 'मेनू' : 'Menu'}
            </Text>
          </button>
        </Box>
      </Flex>

      {/* Mobile Navigation Drawer */}
      <AppDrawer
        open={effectiveMobileNavOpen}
        onOpenChange={setMobileNavOpen}
        placement="start"
        size="xs"
        portalTheme="citizen"
        title={village.name[locale]}
        description={locale === 'hi' ? 'सरपंच पोर्टल मेनू' : 'Sarpanch Portal Menu'}
        closeLabel={tCommon('close')}
        finalFocusEl={() => mobileMenuTriggerRef.current}
      >
        <Stack gap="4">
          <HStack
            justifyContent="space-between"
            alignItems="center"
            p="2.5"
            borderRadius="8px"
            bg="#F6F8FC"
            borderWidth="1px"
            borderColor="#E4EAF5"
            gap="2"
            flexWrap="wrap"
          >
            <FontSizeControl size="sm" />
            <LanguageSwitcher size="sm" showIcon={false} shortLabels />
          </HStack>

          {renderSidebarLinks(false, () => setMobileNavOpen(false))}

          <Box borderTopWidth="1px" borderColor="#E4EAF5" pt="3">
            {renderLogoutButton(false, () => setMobileNavOpen(false))}
          </Box>
        </Stack>
      </AppDrawer>

      {/* Logout Confirmation */}
      <ConfirmDialog
        open={logoutOpen}
        onOpenChange={setLogoutOpen}
        title={locale === 'hi' ? 'क्या आप लॉगआउट करना चाहती हैं?' : tAuth('logoutConfirmTitle')}
        description={
          locale === 'hi'
            ? 'इस डिवाइस पर आपका सत्र समाप्त हो जाएगा। डैशबोर्ड देखने के लिए फिर से लॉगिन करें।'
            : tAuth('logoutConfirmDesc')
        }
        confirmLabel={locale === 'hi' ? 'लॉगआउट करें' : tNav('logout')}
        cancelLabel={locale === 'hi' ? 'वापस जाएँ' : tCommon('cancel')}
        danger
        onConfirm={handleConfirmLogout}
      />
    </Flex>
  );
}
