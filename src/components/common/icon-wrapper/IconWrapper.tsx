'use client';

import { Box } from '@chakra-ui/react';
import type { LucideIcon } from 'lucide-react';
import { ICON_SIZES, ICON_STROKE_WIDTH, type IconSizeToken } from '@/theme';

export interface IconWrapperProps {
  icon: LucideIcon;
  size?: IconSizeToken;
  color?: string;
  strokeWidth?: number;
  label?: string;
}

/**
 * Consistent Lucide icon presenter using GPDP size & stroke guidelines.
 * Decorative by default (aria-hidden) unless a semantic label is supplied.
 */
export function IconWrapper({
  icon: IconComponent,
  size = 'md',
  color,
  strokeWidth = ICON_STROKE_WIDTH,
  label,
}: IconWrapperProps) {
  const pixelSize = ICON_SIZES[size];

  return (
    <Box
      as="span"
      display="inline-flex"
      alignItems="center"
      justifyContent="center"
      color={color}
      flexShrink={0}
    >
      <IconComponent
        size={pixelSize}
        strokeWidth={strokeWidth}
        aria-hidden={label ? undefined : true}
        aria-label={label}
        role={label ? 'img' : undefined}
      />
    </Box>
  );
}
