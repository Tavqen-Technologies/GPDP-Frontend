import { Dialog, HStack, Portal } from '@chakra-ui/react';
import { useRef, useState } from 'react';
import { AppButton } from '@/components/ui/button';
import { JIVNARA_SHADOWS, TRANSLUCENT_SURFACES } from '@/theme';
import type { ConfirmDialogProps } from './ConfirmDialog.types';

/**
 * Accessible confirmation dialog supporting async confirmation, duplicate-click prevention,
 * and safe initial focus on Cancel for destructive actions.
 */
export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  danger = false,
  loading = false,
  onConfirm,
}: ConfirmDialogProps) {
  const cancelRef = useRef<HTMLButtonElement | null>(null);
  const inFlightRef = useRef(false);
  const [submitting, setSubmitting] = useState(false);

  const isBusy = loading || submitting;

  const handleConfirm = async () => {
    if (isBusy || inFlightRef.current) {
      return;
    }

    inFlightRef.current = true;
    setSubmitting(true);
    try {
      await onConfirm();
      onOpenChange(false);
    } finally {
      inFlightRef.current = false;
      setSubmitting(false);
    }
  };

  return (
    <Dialog.Root
      open={open}
      role="alertdialog"
      placement="center"
      size="sm"
      unmountOnExit
      initialFocusEl={danger ? () => cancelRef.current : undefined}
      closeOnInteractOutside={!isBusy}
      closeOnEscape={!isBusy}
      onOpenChange={(details) => onOpenChange(details.open)}
    >
      <Portal>
        <Dialog.Backdrop zIndex="modalOverlay" style={TRANSLUCENT_SURFACES.dialogBackdrop} />
        <Dialog.Positioner zIndex="modalContent" p={{ base: 3, md: 6 }}>
          <Dialog.Content
            bg="#FFFFFF"
            w="full"
            maxW={{ base: 'calc(100vw - 24px)', md: 'min(400px, calc(100vw - 32px))' }}
            borderRadius="16px"
            borderWidth="1px"
            borderColor="#E7EDF3"
            boxShadow={JIVNARA_SHADOWS.dialog}
          >
            <Dialog.Header>
              <Dialog.Title textStyle="heading4">{title}</Dialog.Title>
            </Dialog.Header>
            <Dialog.Body>
              <Dialog.Description textStyle="bodyMedium" color="fg.muted">
                {description}
              </Dialog.Description>
            </Dialog.Body>
            <Dialog.Footer>
              <HStack justify="flex-end" gap={3} width="full" flexWrap="wrap">
                <AppButton
                  ref={cancelRef}
                  variant="outline"
                  size="md"
                  disabled={isBusy}
                  onClick={() => onOpenChange(false)}
                >
                  {cancelLabel}
                </AppButton>
                <AppButton
                  variant={danger ? 'danger' : 'primary'}
                  size="md"
                  loading={isBusy}
                  onClick={handleConfirm}
                >
                  {confirmLabel}
                </AppButton>
              </HStack>
            </Dialog.Footer>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
}
