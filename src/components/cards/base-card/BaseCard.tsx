'use client';

import { Card } from '@chakra-ui/react';
import type { BaseCardProps } from './BaseCard.types';

export function BaseCard({
  header,
  footer,
  children,
  variant = 'outline',
  bordered = true,
  shadow,
  size = 'md',
  bg,
  borderColor,
}: BaseCardProps) {
  return (
    <Card.Root
      variant={variant === 'interactive' ? 'outline' : variant}
      size={size}
      borderWidth={bordered ? '1px' : '0px'}
      boxShadow={shadow}
      bg={bg}
      borderColor={borderColor}
      width="full"
    >
      {header ? <Card.Header>{header}</Card.Header> : null}
      <Card.Body>{children}</Card.Body>
      {footer ? <Card.Footer>{footer}</Card.Footer> : null}
    </Card.Root>
  );
}
