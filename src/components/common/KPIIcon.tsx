'use client';

import { Flex } from '@chakra-ui/react';
import {
  getGpdpIconMeta,
  type GpdpIconKey,
  SERVICE_ICON_PALETTES,
  type ServiceDomainKey,
} from '@/config/icon.config';
import { ICON_STROKE_WIDTH } from '@/theme';

export interface KPIIconProps {
  iconKey?: GpdpIconKey;
  domain?: ServiceDomainKey;
  size?: number;
  iconSize?: number;
}

/**
 * Variant B — Administrative Dashboard Icon: dark colored icon (22-26px) inside
 * soft pastel rounded square tile (44-52px) per Jivnara_UI_Guide.docx.
 */
export function KPIIcon({
  iconKey = 'panchayat',
  domain,
  size = 48,
  iconSize = 24,
}: KPIIconProps) {
  const meta = getGpdpIconMeta(iconKey);
  const IconComp = meta.icon;
  const palette = domain ? SERVICE_ICON_PALETTES[domain] : meta.palette;

  return (
    <Flex
      w={`${size}px`}
      h={`${size}px`}
      borderRadius="14px"
      bg={palette.tileBg}
      color={palette.iconColor}
      alignItems="center"
      justifyContent="center"
      flexShrink={0}
      aria-hidden="true"
    >
      <IconComp size={iconSize} strokeWidth={ICON_STROKE_WIDTH} color={palette.iconColor} />
    </Flex>
  );
}
