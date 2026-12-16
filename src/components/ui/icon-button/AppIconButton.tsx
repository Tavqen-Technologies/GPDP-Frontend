'use client';

import { Box, chakra, Spinner, useRecipe } from '@chakra-ui/react';
import { forwardRef, type MouseEvent } from 'react';
import { buttonRecipe } from '@/theme';
import type { AppIconButtonProps } from './AppIconButton.types';

const ICON_BOX_SIZE_MAP = {
  sm: '9',
  md: 'touchTarget',
  lg: '12',
  xl: '14',
} as const;

/**
 * Accessible icon-only button requiring an explicit aria-label.
 */
export const AppIconButton = forwardRef<HTMLButtonElement, AppIconButtonProps>(
  function AppIconButton(
    {
      icon,
      variant = 'ghost',
      size = 'md',
      type = 'button',
      loading = false,
      disabled = false,
      onClick,
      ...rest
    },
    ref,
  ) {
    const getButtonStyles = useRecipe({ recipe: buttonRecipe });
    const isInactive = disabled || loading;

    const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
      if (isInactive) {
        event.preventDefault();
        return;
      }
      onClick?.(event);
    };

    return (
      <chakra.button
        ref={ref}
        type={type}
        disabled={isInactive}
        aria-disabled={isInactive || undefined}
        aria-busy={loading || undefined}
        data-loading={loading ? '' : undefined}
        minW={ICON_BOX_SIZE_MAP[size]}
        w={ICON_BOX_SIZE_MAP[size]}
        h={ICON_BOX_SIZE_MAP[size]}
        px="0"
        css={getButtonStyles({ variant, size })}
        onClick={handleClick}
        {...rest}
      >
        {loading ? (
          <Spinner size="sm" aria-hidden="true" />
        ) : (
          <Box
            as="span"
            display="inline-flex"
            alignItems="center"
            justifyContent="center"
            aria-hidden="true"
          >
            {icon}
          </Box>
        )}
      </chakra.button>
    );
  },
);
