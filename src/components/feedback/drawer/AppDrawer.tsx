'use client';

import { Drawer, Portal } from '@chakra-ui/react';
import { X } from 'lucide-react';
import { AppIconButton } from '@/components/ui/icon-button';
import { ICON_SIZES, ICON_STROKE_WIDTH } from '@/theme';
import type { AppDrawerProps } from './AppDrawer.types';

export function AppDrawer({
  open,
  onOpenChange,
  title,
  description,
  placement = 'end',
  size = 'sm',
  children,
  footer,
  closeLabel = 'Close drawer',
}: AppDrawerProps) {
  return (
    <Drawer.Root
      open={open}
      placement={placement}
      size={size}
      unmountOnExit
      onOpenChange={(details) => onOpenChange(details.open)}
    >
      <Portal>
        <Drawer.Backdrop />
        <Drawer.Positioner>
          <Drawer.Content bg="bg.surface">
            <Drawer.Header>
              <div>
                <Drawer.Title textStyle="heading4">{title}</Drawer.Title>
                {description ? (
                  <Drawer.Description textStyle="bodySmall" color="fg.muted" mt={1}>
                    {description}
                  </Drawer.Description>
                ) : null}
              </div>
              <Drawer.CloseTrigger asChild>
                <AppIconButton
                  aria-label={closeLabel}
                  size="sm"
                  variant="ghost"
                  icon={<X size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />}
                />
              </Drawer.CloseTrigger>
            </Drawer.Header>

            <Drawer.Body overflowY="auto">{children}</Drawer.Body>

            {footer ? <Drawer.Footer>{footer}</Drawer.Footer> : null}
          </Drawer.Content>
        </Drawer.Positioner>
      </Portal>
    </Drawer.Root>
  );
}
