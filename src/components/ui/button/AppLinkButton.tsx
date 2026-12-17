'use client';

import { Box, chakra, useRecipe } from '@chakra-ui/react';
import Link from 'next/link';
import type { CSSProperties, ReactNode } from 'react';
import { buttonRecipe } from '@/theme';
import type { AppButtonSize, AppButtonVariant } from './AppButton.types';

export interface AppLinkButtonProps {
  href: string;
  variant?: AppButtonVariant;
  size?: AppButtonSize;
  startIcon?: ReactNode;
  endIcon?: ReactNode;
  fullWidth?: boolean;
  external?: boolean;
  children: ReactNode;
  ariaLabel?: string;
  style?: CSSProperties;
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
  external = false,
  children,
  ariaLabel,
  style,
}: AppLinkButtonProps) {
  const getButtonStyles = useRecipe({ recipe: buttonRecipe });
  const isInternal = href.startsWith('/') && !external;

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
        style={style}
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
      target={external ? '_blank' : undefined}
      rel={external ? 'noopener noreferrer' : undefined}
      aria-label={ariaLabel}
      textDecoration="none"
      width={fullWidth ? 'full' : undefined}
      css={getButtonStyles({ variant, size })}
      style={style}
    >
      {content}
    </chakra.a>
  );
}
