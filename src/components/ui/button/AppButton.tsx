'use client';

import { Box, chakra, Spinner, useRecipe } from '@chakra-ui/react';
import { forwardRef, type MouseEvent } from 'react';
import { buttonRecipe } from '@/theme';
import type { AppButtonProps } from './AppButton.types';

/**
 * Reusable accessible button using the GPDP Chakra UI v3 button recipe.
 * Defaults to type="button" and prevents duplicate clicks while loading.
 */
export const AppButton = forwardRef<HTMLButtonElement, AppButtonProps>(function AppButton(
  {
    variant = 'primary',
    size = 'md',
    type = 'button',
    loading = false,
    loadingText,
    disabled = false,
    startIcon,
    endIcon,
    fullWidth = false,
    onClick,
    children,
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
      width={fullWidth ? 'full' : undefined}
      css={getButtonStyles({ variant, size })}
      onClick={handleClick}
      {...rest}
    >
      {loading ? (
        <Box as="span" display="inline-flex" alignItems="center" gap={2}>
          <Spinner size="sm" aria-hidden="true" />
          <Box as="span">{loadingText ?? children}</Box>
        </Box>
      ) : (
        <>
          {startIcon ? (
            <Box
              as="span"
              display="inline-flex"
              alignItems="center"
              flexShrink={0}
              aria-hidden="true"
            >
              {startIcon}
            </Box>
          ) : null}
          {children ? <Box as="span">{children}</Box> : null}
          {endIcon ? (
            <Box
              as="span"
              display="inline-flex"
              alignItems="center"
              flexShrink={0}
              aria-hidden="true"
            >
              {endIcon}
            </Box>
          ) : null}
        </>
      )}
    </chakra.button>
  );
});
