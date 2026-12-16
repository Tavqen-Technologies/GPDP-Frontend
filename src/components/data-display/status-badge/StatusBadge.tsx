'use client';

import { Box, chakra, useRecipe } from '@chakra-ui/react';
import { badgeRecipe } from '@/theme';
import type { StatusBadgeProps } from './StatusBadge.types';

/**
 * Generic semantic status badge. Never communicates status by color alone:
 * always renders text label plus optional icon or dot indicator.
 */
export function StatusBadge({
  variant = 'neutral',
  label,
  icon,
  showDot = false,
  size = 'md',
}: StatusBadgeProps) {
  const getBadgeStyles = useRecipe({ recipe: badgeRecipe });

  return (
    <chakra.span css={getBadgeStyles({ variant, size })}>
      {showDot && !icon ? (
        <Box
          as="span"
          boxSize="2"
          borderRadius="full"
          bg={`status.${variant}`}
          flexShrink={0}
          aria-hidden="true"
        />
      ) : null}
      {icon ? (
        <Box as="span" display="inline-flex" alignItems="center" flexShrink={0} aria-hidden="true">
          {icon}
        </Box>
      ) : null}
      <span>{label}</span>
    </chakra.span>
  );
}
