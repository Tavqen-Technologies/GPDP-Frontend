import { Badge, Box, Flex, HStack, Menu, Portal, Stack, Text } from '@chakra-ui/react';
import { LuBell, LuChevronDown, LuLandmark, LuLogOut, LuSettings, LuUser } from 'react-icons/lu';
import { Link } from 'react-router-dom';
import { useTranslations } from '@/i18n/I18nContext';
import { AppButton, AppLinkButton } from '@/components/ui/button';
import { AppIconButton } from '@/components/ui/icon-button';
import { ICON_SIZES, ICON_STROKE_WIDTH, JIVNARA_SHADOWS, TRANSLUCENT_SURFACES } from '@/theme';
import type { RoleNavigationItem } from '@/types';
import { NavIcon } from './nav-icons';

export function BrandMark({
  title,
  shortTitle,
  subtitle,
  href,
  compact = false,
}: {
  title: string;
  shortTitle?: string;
  subtitle?: string;
  href: string;
  compact?: boolean;
}) {
  return (
    <Box asChild display="inline-flex" alignItems="center" gap="2.5" textDecoration="none" minW="0">
      <Link to={href}>
        <Flex
          w={compact ? '36px' : { base: '36px', xl: '40px' }}
          h={compact ? '36px' : { base: '36px', xl: '40px' }}
          borderRadius="lg"
          bg="action.primary.subtle"
          borderWidth="1px"
          borderColor="border.strong"
          color="action.primary"
          alignItems="center"
          justifyContent="center"
          flexShrink={0}
        >
          <LuLandmark
            size={compact ? ICON_SIZES.sm : ICON_SIZES.md}
            strokeWidth={ICON_STROKE_WIDTH}
            aria-hidden="true"
          />
        </Flex>
        <Stack gap="0" minW="0">
          {shortTitle ? (
            <>
              <Text
                display={{ base: 'block', sm: 'none' }}
                fontSize="15px"
                color="fg.default"
                fontWeight="bold"
                lineHeight="1.5"
                pt="2px"
                pb="1px"
                whiteSpace="nowrap"
                truncate
              >
                {shortTitle}
              </Text>
              <Text
                display={{ base: 'none', sm: 'block' }}
                fontSize={
                  compact
                    ? '15px'
                    : {
                        base: '15px',
                        lg: 'clamp(14.5px, 0.96rem, 16px)',
                        xl: 'clamp(16px, 1.04rem, 17.5px)',
                      }
                }
                color="fg.default"
                fontWeight="bold"
                lineHeight="1.5"
                pt="2px"
                pb="1px"
                whiteSpace="nowrap"
                truncate
              >
                {title}
              </Text>
            </>
          ) : (
            <Text
              fontSize={
                compact
                  ? '15px'
                  : {
                      base: '15px',
                      lg: 'clamp(14.5px, 0.96rem, 16px)',
                      xl: 'clamp(16px, 1.04rem, 17.5px)',
                    }
              }
              color="fg.default"
              fontWeight="bold"
              lineHeight="1.5"
              pt="2px"
              pb="1px"
              whiteSpace="nowrap"
              truncate
            >
              {title}
            </Text>
          )}
          {subtitle && !compact ? (
            <Text
              display={{ base: 'none', xl: 'block' }}
              fontSize="clamp(11px, 0.72rem, 12.5px)"
              color="fg.muted"
              lineHeight="1.45"
              pt="1px"
              pb="1px"
              whiteSpace="nowrap"
              truncate
            >
              {subtitle}
            </Text>
          ) : null}
        </Stack>
      </Link>
    </Box>
  );
}

export function NotificationBellButton({
  unreadCount = 0,
  href,
  onClick,
}: {
  unreadCount?: number;
  href?: string;
  onClick?: () => void;
}) {
  const tNav = useTranslations('navigation');
  const label =
    unreadCount > 0 ? `${tNav('notifications')} (${unreadCount})` : tNav('notifications');

  const badgeNode =
    unreadCount > 0 ? (
      <Box
        as="span"
        position="absolute"
        top="-5px"
        right="-5px"
        minW="18px"
        h="18px"
        px="1"
        borderRadius="full"
        bg="#AE1633"
        color="#FFFFFF"
        borderWidth="2px"
        borderColor="bg.surface"
        fontSize="10px"
        fontWeight="700"
        lineHeight="1"
        display="inline-flex"
        alignItems="center"
        justifyContent="center"
        boxShadow="xs"
        pointerEvents="none"
        data-testid="header-unread-badge"
      >
        {unreadCount > 99 ? '99+' : unreadCount}
      </Box>
    ) : null;

  if (href) {
    return (
      <Box
        asChild
        position="relative"
        display="inline-flex"
        alignItems="center"
        justifyContent="center"
        w={{ base: '36px', md: '38px' }}
        h={{ base: '36px', md: '38px' }}
        overflow="visible"
        borderRadius="12px"
        bg="#FFFFFFB8"
        borderWidth="1px"
        borderColor="#D7E1EB"
        color="#191D20"
        transition="all 150ms ease"
        style={TRANSLUCENT_SURFACES.headerControl}
        _hover={{
          bg: '#F6FAFD',
          borderColor: '#075A95',
          color: '#075A95',
        }}
      >
        <Link to={href} aria-label={label}>
          <LuBell size={18} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
          {badgeNode}
        </Link>
      </Box>
    );
  }

  return (
    <Box position="relative" display="inline-flex" overflow="visible">
      <AppIconButton
        aria-label={label}
        variant="outline"
        size="sm"
        onClick={onClick}
        icon={<LuBell size={18} strokeWidth={ICON_STROKE_WIDTH} />}
      />
      {badgeNode}
    </Box>
  );
}

export function ProfileMenu({
  userName,
  roleLabel,
  onOpenProfile,
  onOpenPreferences,
  onRequestLogout,
  signInHref,
  portalTheme,
}: {
  userName?: string | null;
  roleLabel?: string | null;
  onOpenProfile?: () => void;
  onOpenPreferences?: () => void;
  onRequestLogout?: () => void;
  signInHref?: string;
  portalTheme?: 'citizen';
}) {
  const tNav = useTranslations('navigation');

  if (!userName && signInHref) {
    return (
      <AppLinkButton href={signInHref} size="sm" variant="primary">
        {tNav('signIn')}
      </AppLinkButton>
    );
  }

  const initials = (userName || 'GP').trim().slice(0, 2);

  return (
    <Menu.Root>
      <Menu.Trigger asChild>
        <AppButton
          size="sm"
          variant="outline"
          aria-label={tNav('profile')}
          endIcon={<LuChevronDown size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />}
        >
          <HStack
            gap="1.5"
            maxW={{ base: '32px', sm: '112px', lg: '86px', xl: '124px', '2xl': '144px' }}
          >
            <Flex
              w="24px"
              h="24px"
              borderRadius="full"
              bg="action.primary.subtle"
              color="action.primary"
              fontSize="11px"
              fontWeight="bold"
              alignItems="center"
              justifyContent="center"
              flexShrink={0}
              aria-hidden="true"
            >
              {initials}
            </Flex>
            <Text
              display={{ base: 'none', sm: 'block' }}
              fontSize="clamp(12px, 0.82rem, 13.5px)"
              fontWeight="semibold"
              lineHeight="1.5"
              pt="2px"
              pb="1px"
              whiteSpace="nowrap"
              truncate
            >
              {userName ?? tNav('profile')}
            </Text>
          </HStack>
        </AppButton>
      </Menu.Trigger>
      <Portal>
        <Menu.Positioner>
          <Menu.Content
            data-portal={portalTheme}
            bg="#FFFFFF"
            borderWidth="1px"
            borderColor="#E6EDF4"
            borderRadius="14px"
            boxShadow={JIVNARA_SHADOWS.menuAndHover}
            p="1.5"
            minW="210px"
            zIndex="1500"
          >
            {roleLabel ? (
              <Box px="3" py="1.5" borderBottomWidth="1px" borderColor="border.default" mb="1">
                <Text textStyle="caption" color="fg.muted">
                  {roleLabel}
                </Text>
              </Box>
            ) : null}
            <Menu.Item value="profile" onClick={onOpenProfile}>
              <HStack gap="2">
                <LuUser size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
                <Text textStyle="bodySmall">{tNav('profile')}</Text>
              </HStack>
            </Menu.Item>
            <Menu.Item value="preferences" onClick={onOpenPreferences}>
              <HStack gap="2">
                <LuSettings size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
                <Text textStyle="bodySmall">{tNav('preferences')}</Text>
              </HStack>
            </Menu.Item>
            <Menu.Separator />
            <Menu.Item value="logout" color="status.error" onClick={onRequestLogout}>
              <HStack gap="2">
                <LuLogOut size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
                <Text textStyle="bodySmall">{tNav('logout')}</Text>
              </HStack>
            </Menu.Item>
          </Menu.Content>
        </Menu.Positioner>
      </Portal>
    </Menu.Root>
  );
}

export function NavItemRow({
  item,
  label,
  upcomingLabel,
  isActive,
  collapsed = false,
  onNavigate,
}: {
  item: RoleNavigationItem;
  label: string;
  upcomingLabel: string;
  isActive: boolean;
  collapsed?: boolean;
  onNavigate?: () => void;
}) {
  if (item.isUpcoming) {
    return (
      <Flex
        role="button"
        aria-disabled="true"
        alignItems="center"
        justifyContent={collapsed ? 'center' : 'space-between'}
        gap="2.5"
        px="3"
        py="2.5"
        minH="44px"
        borderRadius="md"
        color="fg.muted"
        bg="transparent"
        opacity={0.75}
        cursor="not-allowed"
        title={`${label} — ${upcomingLabel}`}
      >
        <HStack gap="2.5" minW="0">
          <NavIcon icon={item.icon} />
          {!collapsed ? (
            <Text textStyle="bodySmall" truncate>
              {label}
            </Text>
          ) : null}
        </HStack>
        {!collapsed ? (
          <Badge size="sm" variant="subtle" colorPalette="gray" flexShrink={0}>
            {upcomingLabel}
          </Badge>
        ) : null}
      </Flex>
    );
  }

  return (
    <Box
      asChild
      display="flex"
      alignItems="center"
      justifyContent={collapsed ? 'center' : 'flex-start'}
      gap="2.5"
      px="3"
      py="2.5"
      minH="44px"
      borderRadius="12px"
      textDecoration="none"
      fontWeight={isActive ? 'bold' : 'medium'}
      bg={isActive ? '#DFE8FF' : 'transparent'}
      color={isActive ? '#174D88' : '#344553'}
      borderWidth={isActive ? '1px' : '0px'}
      borderColor={isActive ? '#075A95' : 'transparent'}
      _hover={{
        bg: isActive ? '#DFE8FF' : '#F6FAFD',
        color: isActive ? '#174D88' : '#075A95',
      }}
      title={collapsed ? label : undefined}
      aria-current={isActive ? 'page' : undefined}
    >
      <Link to={item.href} onClick={onNavigate}>
        <NavIcon icon={item.icon} />
        {!collapsed ? (
          <Text textStyle="bodySmall" truncate>
            {label}
          </Text>
        ) : null}
      </Link>
    </Box>
  );
}
