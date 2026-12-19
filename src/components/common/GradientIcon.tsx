'use client';

import { Flex, Stack, Text } from '@chakra-ui/react';
import { getGpdpIconMeta, type GpdpIconKey, type ServiceDomainKey } from '@/config/icon.config';
import { ICON_STROKE_WIDTH } from '@/theme';

export interface GradientIconProps {
  iconKey?: GpdpIconKey;
  domain?: ServiceDomainKey;
  label?: string;
  size?: number;
  iconSize?: number;
}

/**
 * Minimal line icon used for citizen and official quick-service links.
 */
export function GradientIcon({
  iconKey = 'panchayat',
  label,
  size = 56,
  iconSize = 26,
}: GradientIconProps) {
  const meta = getGpdpIconMeta(iconKey);
  const IconComp = meta.icon;

  const circle = (
    <Flex
      w={`${size}px`}
      h={`${size}px`}
      borderRadius="8px"
      borderWidth="1px"
      borderColor="#E5E7EB"
      alignItems="center"
      justifyContent="center"
      flexShrink={0}
      bg="#FFF0DB"
      color="#9A5B25"
      transition="border-color 150ms ease, background-color 150ms ease"
      _hover={{ borderColor: '#9A5B25', bg: '#FFE5C1' }}
      aria-hidden="true"
    >
      <IconComp size={iconSize} strokeWidth={ICON_STROKE_WIDTH} color="#9A5B25" />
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
        color="#1E3A5F"
        lineHeight="1.6"
        textAlign="center"
      >
        {label}
      </Text>
    </Stack>
  );
}
