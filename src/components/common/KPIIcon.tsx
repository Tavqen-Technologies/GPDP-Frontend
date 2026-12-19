'use client';

import { Flex } from '@chakra-ui/react';
import { getGpdpIconMeta, type GpdpIconKey, type ServiceDomainKey } from '@/config/icon.config';
import { ICON_STROKE_WIDTH } from '@/theme';

export interface KPIIconProps {
  iconKey?: GpdpIconKey;
  domain?: ServiceDomainKey;
  size?: number;
  iconSize?: number;
}

/**
 * Administrative dashboard icon using the shared flat portal treatment.
 */
export function KPIIcon({ iconKey = 'panchayat', size = 48, iconSize = 24 }: KPIIconProps) {
  const meta = getGpdpIconMeta(iconKey);
  const IconComp = meta.icon;

  return (
    <Flex
      w={`${size}px`}
      h={`${size}px`}
      borderRadius="8px"
      borderWidth="1px"
      borderColor="#E5E7EB"
      bg="#FFF0DB"
      color="#9A5B25"
      alignItems="center"
      justifyContent="center"
      flexShrink={0}
      aria-hidden="true"
    >
      <IconComp size={iconSize} strokeWidth={ICON_STROKE_WIDTH} color="#9A5B25" />
    </Flex>
  );
}
