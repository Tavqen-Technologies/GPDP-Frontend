'use client';

import { Badge, Box, Flex, HStack, Menu, Portal, Stack, Text } from '@chakra-ui/react';
import { Bell, ChevronDown, Landmark, LogOut, Settings, User } from 'lucide-react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { AppButton, AppLinkButton } from '@/components/ui/button';
import { AppIconButton } from '@/components/ui/icon-button';
import { ICON_SIZES, ICON_STROKE_WIDTH } from '@/theme';
import type { RoleNavigationItem } from '@/types';
import { NavIcon } from './nav-icons';

export function BrandMark({
  title,
  subtitle,
  href,
  compact = false,
}: {
  title: string;
  subtitle?: string;
  href: string;
  compact?: boolean;
}) {
  return (
    <Box asChild display="inline-flex" alignItems="center" gap="2.5" textDecoration="none">
      <Link href={href}>
        <Flex
          w={compact ? '9' : '10'}
          h={compact ? '9' : '10'}
          borderRadius="lg"
          bg="action.primary"
          color="fg.inverted"
          alignItems="center"
          justifyContent="center"
          flexShrink={0}
        >
          <Landmark
            size={compact ? ICON_SIZES.sm : ICON_STROKE_WIDTH ? ICON_SIZES.md : ICON_SIZES.md}
            strokeWidth={ICON_STROKE_WIDTH}
            aria-hidden="true"
          />
        </Flex>
        <Stack gap="0" minW="0">
          <Text
            textStyle={compact ? 'label' : 'heading4'}
            color="fg.default"
            fontWeight="bold"
            lineHeight="tight"
            truncate
          >
            {title}
          </Text>
          {subtitle && !compact ? (
            <Text textStyle="caption" color="fg.muted" lineHeight="tight" truncate>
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
      <Badge
        position="absolute"
        top="-1"
        right="-1"
        size="sm"
        borderRadius="full"
        bg="status.error"
        color="fg.inverted"
        px="1.5"
        fontSize="xs"
        pointerEvents="none"
        data-testid="header-unread-badge"
      >
        {unreadCount > 99 ? '99+' : unreadCount}
      </Badge>
    ) : null;

  if (href) {
    return (
      <Box
        asChild
        position="relative"
        display="inline-flex"
        alignItems="center"
        justifyContent="center"
        minW="11"
        minH="11"
        borderRadius="md"
        color="fg.default"
        _hover={{ bg: 'bg.subtle', color: 'action.primary' }}
      >
        <Link href={href} aria-label={label}>
          <Bell size={ICON_SIZES.md} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
          {badgeNode}
        </Link>
      </Box>
    );
  }

  return (
    <Box position="relative" display="inline-flex">
      <AppIconButton
        aria-label={label}
        variant="ghost"
        size="sm"
        onClick={onClick}
        icon={<Bell size={ICON_SIZES.md} strokeWidth={ICON_STROKE_WIDTH} />}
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
}: {
  userName?: string | null;
  roleLabel?: string | null;
  onOpenProfile?: () => void;
  onOpenPreferences?: () => void;
  onRequestLogout?: () => void;
  signInHref?: string;
}) {
  const tNav = useTranslations('navigation');

  if (!userName && signInHref) {
    return (
      <AppLinkButton href={signInHref} size="sm" variant="primary">
        {tNav('signIn')}
      </AppLinkButton>
    );
  }

  return (
    <Menu.Root>
      <Menu.Trigger asChild>
        <AppButton
          size="sm"
          variant="outline"
          aria-label={tNav('profile')}
          endIcon={<ChevronDown size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />}
        >
          <HStack gap="1.5" maxW="160px">
            <User size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
            <Text truncate>{userName ?? tNav('profile')}</Text>
          </HStack>
        </AppButton>
      </Menu.Trigger>
      <Portal>
        <Menu.Positioner>
          <Menu.Content
            bg="bg.surface"
            borderWidth="1px"
            borderColor="border.default"
            borderRadius="lg"
            boxShadow="md"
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
                <User size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
                <Text textStyle="bodySmall">{tNav('profile')}</Text>
              </HStack>
            </Menu.Item>
            <Menu.Item value="preferences" onClick={onOpenPreferences}>
              <HStack gap="2">
                <Settings size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
                <Text textStyle="bodySmall">{tNav('preferences')}</Text>
              </HStack>
            </Menu.Item>
            <Menu.Separator />
            <Menu.Item value="logout" color="status.error" onClick={onRequestLogout}>
              <HStack gap="2">
                <LogOut size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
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
      borderRadius="md"
      textDecoration="none"
      fontWeight={isActive ? 'semibold' : 'medium'}
      bg={isActive ? 'primary.50' : 'transparent'}
      color={isActive ? 'action.primary' : 'fg.default'}
      _hover={{
        bg: isActive ? 'primary.100' : 'bg.muted',
        color: isActive ? 'action.primary' : 'fg.default',
      }}
      title={collapsed ? label : undefined}
      aria-current={isActive ? 'page' : undefined}
    >
      <Link href={item.href} onClick={onNavigate}>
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
