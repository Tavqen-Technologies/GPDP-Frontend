'use client';

import { Box, chakra, useRecipe } from '@chakra-ui/react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { buttonRecipe } from '@/theme';
import type { AppButtonSize, AppButtonVariant } from './AppButton.types';

export interface AppLinkButtonProps {
  href: string;
  variant?: AppButtonVariant;
  size?: AppButtonSize;
  startIcon?: ReactNode;
  endIcon?: ReactNode;
  fullWidth?: boolean;
  children: ReactNode;
  ariaLabel?: string;
}

/**
 * Semantic anchor (`Link` for internal routes, native `<a>` for `tel:`/external)
 * styled via the GPDP Chakra UI v3 button recipe without nesting `<button>` inside `<a>`.
 */
export function AppLinkButton({
  href,
  variant = 'primary',
  size = 'md',
  startIcon,
  endIcon,
  fullWidth = false,
  children,
  ariaLabel,
}: AppLinkButtonProps) {
  const getButtonStyles = useRecipe({ recipe: buttonRecipe });
  const isInternal = href.startsWith('/');

  const content = (
    <>
      {startIcon ? (
        <Box as="span" display="inline-flex" alignItems="center" flexShrink={0} aria-hidden="true">
          {startIcon}
        </Box>
      ) : null}
      <Box as="span">{children}</Box>
      {endIcon ? (
        <Box as="span" display="inline-flex" alignItems="center" flexShrink={0} aria-hidden="true">
          {endIcon}
        </Box>
      ) : null}
    </>
  );

  if (isInternal) {
    return (
      <chakra.a
        asChild
        textDecoration="none"
        width={fullWidth ? 'full' : undefined}
        css={getButtonStyles({ variant, size })}
      >
        <Link href={href} aria-label={ariaLabel}>
          {content}
        </Link>
      </chakra.a>
    );
  }

  return (
    <chakra.a
      href={href}
      aria-label={ariaLabel}
      textDecoration="none"
      width={fullWidth ? 'full' : undefined}
      css={getButtonStyles({ variant, size })}
    >
      {content}
    </chakra.a>
  );
}
