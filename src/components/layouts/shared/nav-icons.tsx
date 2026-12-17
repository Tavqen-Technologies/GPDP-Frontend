'use client';

import { getGpdpIconMeta } from '@/config/icon.config';
import { ICON_SIZES, ICON_STROKE_WIDTH } from '@/theme';
import type { RoleNavigationItem } from '@/types';

const NAV_ICON_ALIAS: Record<string, string> = {
  business: 'localServices',
  tickets: 'support',
  audit: 'auditLogs',
};

export function NavIcon({
  icon,
  size = ICON_SIZES.sm,
  color,
}: {
  icon?: RoleNavigationItem['icon'];
  size?: number;
  color?: string;
}) {
  const mappedKey = icon ? (NAV_ICON_ALIAS[icon] ?? icon) : 'panchayat';
  const IconComp = getGpdpIconMeta(mappedKey).icon;

  return (
    <IconComp
      size={size}
      strokeWidth={ICON_STROKE_WIDTH}
      color={color}
      aria-hidden="true"
    />
  );
}
