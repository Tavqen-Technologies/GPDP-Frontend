'use client';

import { Flex, Stack, Text } from '@chakra-ui/react';
import {
  getGpdpIconMeta,
  type GpdpIconKey,
  SERVICE_ICON_PALETTES,
  type ServiceDomainKey,
} from '@/config/icon.config';
import { ICON_STROKE_WIDTH, JIVNARA_SHADOWS } from '@/theme';

export interface GradientIconProps {
  iconKey?: GpdpIconKey;
  domain?: ServiceDomainKey;
  label?: string;
  size?: number;
  iconSize?: number;
}

/**
 * Variant A — Circular colored 160deg gradient icon with white 26px symbol and drop shadow.
 * Matches Citizen Quick Services & Official Dashboard Quick Services in Jivnara_UI_Guide.docx.
 */
export function GradientIcon({
  iconKey = 'panchayat',
  domain,
  label,
  size = 56,
  iconSize = 26,
}: GradientIconProps) {
  const meta = getGpdpIconMeta(iconKey);
  const IconComp = meta.icon;
  const palette = domain ? SERVICE_ICON_PALETTES[domain] : meta.palette;

  const circle = (
    <Flex
      w={`${size}px`}
      h={`${size}px`}
      borderRadius="full"
      alignItems="center"
      justifyContent="center"
      flexShrink={0}
      color="#FFFFFF"
      transition="transform 180ms ease, filter 180ms ease"
      _hover={{ transform: 'scale(1.06)' }}
      style={{
        backgroundImage: palette.circularGradient,
        filter: JIVNARA_SHADOWS.circularIconFilter,
      }}
      aria-hidden="true"
    >
      <IconComp size={iconSize} strokeWidth={ICON_STROKE_WIDTH} color="#FFFFFF" />
    </Flex>
  );

  if (!label) {
    return circle;
  }

  return (
    <Stack alignItems="center" gap="2" textAlign="center">
      {circle}
      <Text
        fontSize="0.875rem"
        fontWeight="600"
        color="#23374B"
        lineHeight="1.35"
        textAlign="center"
      >
        {label}
      </Text>
    </Stack>
  );
}
