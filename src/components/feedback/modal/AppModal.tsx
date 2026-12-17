'use client';

import { Dialog, Portal } from '@chakra-ui/react';
import { X } from 'lucide-react';
import { AppIconButton } from '@/components/ui/icon-button';
import { ICON_SIZES, ICON_STROKE_WIDTH, JIVNARA_SHADOWS, TRANSLUCENT_SURFACES } from '@/theme';
import type { AppModalProps } from './AppModal.types';

export function AppModal({
  open,
  onOpenChange,
  title,
  description,
  children,
  footer,
  size = 'md',
  loading = false,
  showCloseButton = true,
  closeOnInteractOutside = true,
  closeOnEscape = true,
  closeLabel = 'Close dialog',
}: AppModalProps) {
  return (
    <Dialog.Root
      open={open}
      size={size}
      placement="center"
      scrollBehavior="inside"
      unmountOnExit
      closeOnInteractOutside={!loading && closeOnInteractOutside}
      closeOnEscape={!loading && closeOnEscape}
      onOpenChange={(details) => onOpenChange(details.open)}
    >
      <Portal>
        <Dialog.Backdrop style={TRANSLUCENT_SURFACES.dialogBackdrop} />
        <Dialog.Positioner p={{ base: 3, md: 6 }}>
          <Dialog.Content
            bg="#FFFFFF"
            borderRadius="18px"
            borderWidth="1px"
            borderColor="#E6EDF4"
            boxShadow={JIVNARA_SHADOWS.dialog}
            maxH="90vh"
          >
            <Dialog.Header>
              <div>
                <Dialog.Title textStyle="heading4">{title}</Dialog.Title>
                {description ? (
                  <Dialog.Description textStyle="bodySmall" color="fg.muted" mt={1}>
                    {description}
                  </Dialog.Description>
                ) : null}
              </div>
              {showCloseButton ? (
                <Dialog.CloseTrigger asChild>
                  <AppIconButton
                    aria-label={closeLabel}
                    size="sm"
                    variant="ghost"
                    disabled={loading}
                    icon={<X size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />}
                  />
                </Dialog.CloseTrigger>
              ) : null}
            </Dialog.Header>

            <Dialog.Body>{children}</Dialog.Body>

            {footer ? <Dialog.Footer>{footer}</Dialog.Footer> : null}
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
}
