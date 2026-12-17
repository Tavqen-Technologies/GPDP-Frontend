'use client';

import { Badge, Box, Flex, HStack, Stack, Text, Tooltip } from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import {
  Activity,
  AlertCircle,
  BarChart3,
  Bell,
  Building2,
  Calendar,
  CheckSquare,
  ClipboardCheck,
  ClipboardList,
  Clock,
  Eye,
  FileCheck,
  FileEdit,
  FilePlus2,
  FileText,
  FileWarning,
  FolderKanban,
  Hammer,
  KeyRound,
  LayoutDashboard,
  LifeBuoy,
  LogOut,
  Map,
  MapPin,
  Megaphone,
  Menu as MenuIcon,
  PanelLeftClose,
  PanelLeftOpen,
  Power,
  RefreshCw,
  Route,
  Settings,
  ShieldCheck,
  Store,
  ToggleRight,
  Upload,
  User,
  UserCheck,
  Users,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { type ReactNode, useEffect, useRef, useState } from 'react';
import { FontSizeControl, LanguageSwitcher, SkipToContent } from '@/components/accessibility';
import { ConfirmDialog } from '@/components/feedback/confirm-dialog';
import { AppDrawer } from '@/components/feedback/drawer';
import { NotificationBellButton, ProfileMenu } from '@/components/layouts/shared/LayoutControls';
import { APP_CONFIG } from '@/config/app.config';
import { QUERY_KEYS } from '@/lib/query-keys';
import { useMocksReady } from '@/mocks/MockProvider';
import { useAuthStore, useUiStore } from '@/store';
import { ICON_SIZES, ICON_STROKE_WIDTH } from '@/theme';
import type { AppLocale } from '@/types';
import { getPortalMetaBySlug } from '../role-metadata';
import { portalService } from '../services/portal.service';
import type { PortalNavItemConfig, PortalRoleSlug } from '../types';

function renderNavIcon(iconKey: PortalNavItemConfig['iconKey'], active: boolean) {
  const props = {
    size: 20,
    strokeWidth: ICON_STROKE_WIDTH,
    color: active ? '#3768C9' : 'currentColor',
    'aria-hidden': true as const,
  };

  switch (iconKey) {
    case 'dashboard':
      return <LayoutDashboard {...props} />;
    case 'notices':
      return <Megaphone {...props} />;
    case 'gramSabha':
    case 'meetings':
      return <Users {...props} />;
    case 'complaints':
      return <FileWarning {...props} />;
    case 'citizens':
    case 'workers':
      return <UserCheck {...props} />;
    case 'projects':
      return <Hammer {...props} />;
    case 'schemes':
      return <FolderKanban {...props} />;
    case 'services':
    case 'listings':
    case 'register':
      return <Store {...props} />;
    case 'reports':
      return <BarChart3 {...props} />;
    case 'tasks':
    case 'assignments':
      return <CheckSquare {...props} />;
    case 'visits':
      return <MapPin {...props} />;
    case 'wards':
      return <Map {...props} />;
    case 'documents':
    case 'evidence':
      return <FileText {...props} />;
    case 'followUps':
    case 'updates':
      return <RefreshCw {...props} />;
    case 'dataEntry':
      return <FilePlus2 {...props} />;
    case 'applications':
      return <ClipboardList {...props} />;
    case 'revisions':
    case 'corrections':
      return <FileEdit {...props} />;
    case 'summary':
      return <FileCheck {...props} />;
    case 'proposals':
      return <ClipboardCheck {...props} />;
    case 'deliveries':
    case 'allocation':
      return <Upload {...props} />;
    case 'announcements':
      return <Megaphone {...props} />;
    case 'reminders':
      return <Calendar {...props} />;
    case 'routes':
      return <Route {...props} />;
    case 'missedVisits':
    case 'issues':
      return <AlertCircle {...props} />;
    case 'attendance':
      return <ClipboardCheck {...props} />;
    case 'progress':
      return <Activity {...props} />;
    case 'requests':
      return <ClipboardList {...props} />;
    case 'hours':
      return <Clock {...props} />;
    case 'verification':
      return <ShieldCheck {...props} />;
    case 'publicProfile':
      return <Eye {...props} />;
    case 'availability':
      return <Power {...props} />;
    case 'users':
      return <Users {...props} />;
    case 'roles':
      return <KeyRound {...props} />;
    case 'villages':
      return <Building2 {...props} />;
    case 'modules':
      return <ToggleRight {...props} />;
    case 'support':
      return <LifeBuoy {...props} />;
    case 'auditLogs':
      return <ShieldCheck {...props} />;
    case 'accessReview':
      return <UserCheck {...props} />;
    case 'notifications':
      return <Bell {...props} />;
    case 'profile':
      return <User {...props} />;
    case 'settings':
      return <Settings {...props} />;
  }
}

export function RolePortalLayout({
  roleSlug,
  children,
}: {
  roleSlug: PortalRoleSlug;
  children: ReactNode;
}) {
  const pathname = usePathname() ?? '';
  const router = useRouter();
  const locale = useLocale() as AppLocale;
  const tApp = useTranslations('app');
  const mocksReady = useMocksReady();
  const user = useAuthStore((state) => state.user);
  const clearSession = useAuthStore((state) => state.clearSession);
  const { isSidebarOpen, toggleSidebar, isMobileNavOpen, setMobileNavOpen } = useUiStore();
  const [logoutOpen, setLogoutOpen] = useState(false);
  const mainScrollRef = useRef<HTMLDivElement>(null);

  const meta = getPortalMetaBySlug(roleSlug);

  useEffect(() => {
    if (mainScrollRef.current) {
      mainScrollRef.current.scrollTop = 0;
    }
  }, [pathname]);

  const notificationsQuery = useQuery({
    queryKey: QUERY_KEYS.userScoped.portalNotifications(roleSlug),
    queryFn: () => portalService.getNotifications(roleSlug),
    enabled: mocksReady,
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
    clearSession();
    setLogoutOpen(false);
    router.replace(meta.rootRoute);
  };

  return (
    <Flex
      h={{ base: 'auto', lg: '100dvh' }}
      minH="100dvh"
      w="full"
      bg="#F8FAFF"
      overflow={{ base: 'visible', lg: 'hidden' }}
      data-portal="sarpanch"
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
        bg="#FFFFFF"
        borderRightWidth="1px"
        borderColor="#E4EAF5"
        transition="width 180ms ease"
      >
        <Flex
          h="70px"
          px={isSidebarOpen ? '4' : '2'}
          alignItems="center"
          justifyContent={isSidebarOpen ? 'flex-start' : 'center'}
          gap="3"
          borderBottomWidth="1px"
          borderColor="#E4EAF5"
          flexShrink={0}
        >
          <Flex
            w="38px"
            h="38px"
            borderRadius="10px"
            bg="#E3EDFF"
            color="#3768C9"
            alignItems="center"
            justifyContent="center"
            flexShrink={0}
          >
            {renderNavIcon('dashboard', true)}
          </Flex>
          {isSidebarOpen ? (
            <Stack gap="0" minW="0" flex="1">
              <Text fontSize="0.9375rem" fontWeight="700" color="#27364D" lineHeight="1.3">
                {meta.portalName[locale]}
              </Text>
              <Text fontSize="0.72rem" color="#58677D" lineHeight="1.3">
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
                  href={item.href}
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
                    borderRadius: '10px',
                    fontSize: '0.92rem',
                    fontWeight: isActive ? 700 : 500,
                    background: isActive ? '#E3EDFF' : 'transparent',
                    color: isActive ? '#2855AB' : '#475569',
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
                      <Tooltip.Content bg="#27364D" color="#FFFFFF" px="2.5" py="1" borderRadius="6px">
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
              <LogOut size={20} strokeWidth={ICON_STROKE_WIDTH} />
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
          borderColor="#E4EAF5"
          h={{ base: '60px', lg: '70px' }}
          flexShrink={0}
          px={{ base: '3', md: '6' }}
          position={{ base: 'sticky', lg: 'relative' }}
          top="0"
          zIndex="20"
        >
          <Flex h="full" alignItems="center" justifyContent="space-between" gap="3">
            <HStack gap="2.5" minW="0">
              <Box display={{ base: 'inline-flex', lg: 'none' }} asChild>
                <button
                  type="button"
                  aria-label={locale === 'hi' ? 'मेनू खोलें' : 'Open menu'}
                  onClick={() => setMobileNavOpen(true)}
                  style={{
                    width: '44px',
                    height: '44px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderRadius: '8px',
                    border: '1px solid #CBD8EF',
                    background: '#F8FAFF',
                    color: '#27364D',
                    cursor: 'pointer',
                  }}
                >
                  <MenuIcon size={20} strokeWidth={ICON_STROKE_WIDTH} />
                </button>
              </Box>

              <Box display={{ base: 'none', lg: 'inline-flex' }} asChild>
                <button
                  type="button"
                  aria-label={isSidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
                  onClick={toggleSidebar}
                  style={{
                    width: '36px',
                    height: '36px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderRadius: '8px',
                    border: '1px solid #E4EAF5',
                    background: '#F8FAFF',
                    color: '#334155',
                    cursor: 'pointer',
                  }}
                >
                  {isSidebarOpen ? (
                    <PanelLeftClose size={18} strokeWidth={ICON_STROKE_WIDTH} />
                  ) : (
                    <PanelLeftOpen size={18} strokeWidth={ICON_STROKE_WIDTH} />
                  )}
                </button>
              </Box>

              <Stack gap="0" minW="0">
                <HStack gap="2" alignItems="center" minW="0">
                  <Text fontSize={{ base: '0.95rem', md: '1.1rem' }} fontWeight="700" color="#27364D" lineHeight="1.35">
                    {locale === 'hi' ? activeNavItem?.labelHi : activeNavItem?.labelEn}
                  </Text>
                  <Badge display={{ base: 'none', md: 'inline-flex' }} bg="#E3EDFF" color="#2855AB" borderRadius="full" px="2" py="0.5" fontSize="0.72rem" fontWeight="600">
                    {meta.title[locale]}
                  </Badge>
                </HStack>
                <Text display={{ base: 'none', sm: 'block' }} fontSize="0.75rem" color="#58677D">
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
                roleLabel={meta.title[locale]}
                onOpenProfile={() => router.push(meta.profileRoute)}
                onOpenPreferences={() => router.push(meta.settingsRoute)}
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
            flex="1"
            w="full"
            maxW="1320px"
            mx="auto"
            px={{ base: '4', md: '6', lg: '7' }}
            pt={{ base: '4', md: '6' }}
            pb={{ base: '92px', lg: '8' }}
          >
            {children}
          </Box>

          <Box bg="#EAF1FF" borderTopWidth="1px" borderColor="#D8E3F6" px={{ base: '4', md: '6' }} py="4" pb={{ base: '84px', lg: '4' }}>
            <Flex
              maxW="1320px"
              mx="auto"
              alignItems="center"
              justifyContent="space-between"
              gap="2"
              flexWrap="wrap"
              fontSize="0.8125rem"
              color="#475569"
            >
              <Text>
                © {new Date().getFullYear()} {tApp('name')} • {meta.portalName[locale]}
              </Text>
              <Text>
                Designed &amp; Developed by <strong style={{ color: '#2855AB' }}>TAVQEN Technologies</strong>
              </Text>
            </Flex>
          </Box>
        </Flex>
      </Flex>

      {/* Mobile Navigation Drawer */}
      <AppDrawer
        open={isMobileNavOpen}
        onOpenChange={(open) => setMobileNavOpen(open)}
        title={meta.portalName[locale]}
      >
        <Stack gap="1.5">
          {sidebarItems.map((item) => {
            const isActive = item.id === activeNavItem?.id;
            return (
              <Link
                key={item.id}
                href={item.href}
                onClick={() => setMobileNavOpen(false)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  minHeight: '44px',
                  padding: '8px 12px',
                  borderRadius: '10px',
                  fontWeight: isActive ? 700 : 500,
                  background: isActive ? '#E3EDFF' : 'transparent',
                  color: isActive ? '#2855AB' : '#334155',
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
              <LogOut size={18} strokeWidth={ICON_STROKE_WIDTH} />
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
        bg="#FFFFFF"
        borderTopWidth="1px"
        borderColor="#E4EAF5"
        zIndex="30"
        px="1"
        py="1"
      >
        <Flex alignItems="center" justifyContent="space-around" gap="1">
          {bottomNavItems.map((item) => {
            const isActive = item.id === activeNavItem?.id;
            return (
              <Link
                key={item.id}
                href={item.href}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '2px',
                  flex: 1,
                  minHeight: '52px',
                  borderRadius: '8px',
                  background: isActive ? '#EFF6FF' : 'transparent',
                  color: isActive ? '#2855AB' : '#475569',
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
