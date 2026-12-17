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
  portalTheme,
}: AppDrawerProps) {
  const isCitizen = portalTheme === 'citizen';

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
          <Drawer.Content bg={isCitizen ? '#FFFFFF' : 'bg.surface'} data-portal={portalTheme}>
            <Drawer.Header
              borderBottomWidth={isCitizen ? '1px' : undefined}
              borderColor={isCitizen ? '#E4EAF5' : undefined}
              style={
                isCitizen
                  ? {
                      background: 'linear-gradient(120deg, #E6F2FF 0%, #EEF0FF 55%, #F2EAFF 100%)',
                    }
                  : undefined
              }
            >
              <div>
                <Drawer.Title textStyle="heading4" color={isCitizen ? '#27364D' : undefined}>
                  {title}
                </Drawer.Title>
                {description ? (
                  <Drawer.Description
                    textStyle="bodySmall"
                    color={isCitizen ? '#475569' : 'fg.muted'}
                    mt={1}
                  >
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
