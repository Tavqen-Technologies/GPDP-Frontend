import { Box, Dialog, HStack, Portal, Stack } from '@chakra-ui/react';
import { useEffect, useRef } from 'react';
import { LuX } from 'react-icons/lu';
import { AppIconButton } from '@/components/ui/icon-button';
import { ICON_SIZES, ICON_STROKE_WIDTH, JIVNARA_SHADOWS, TRANSLUCENT_SURFACES } from '@/theme';
import type { AppModalProps, AppModalSize } from './AppModal.types';

const MODAL_DESKTOP_WIDTHS: Record<AppModalSize, string> = {
  confirm: 'min(400px, calc(100vw - 32px))',
  xs: 'min(400px, calc(100vw - 32px))',
  sm: 'min(480px, calc(100vw - 32px))',
  md: 'min(600px, calc(100vw - 32px))',
  lg: 'min(760px, calc(100vw - 32px))',
  xl: 'min(820px, calc(100vw - 32px))',
  full: 'calc(100vw - 24px)',
};

const MODAL_MOBILE_WIDTHS: Record<AppModalSize, string> = {
  confirm: 'min(400px, calc(100vw - 24px))',
  xs: 'min(400px, calc(100vw - 24px))',
  sm: 'min(480px, calc(100vw - 24px))',
  md: 'min(600px, calc(100vw - 24px))',
  lg: 'min(760px, calc(100vw - 24px))',
  xl: 'min(820px, calc(100vw - 24px))',
  full: 'calc(100vw - 16px)',
};

export function AppModal({
  open,
  onOpenChange,
  title,
  description,
  icon,
  headerBadge,
  children,
  footer,
  size = 'md',
  loading = false,
  showCloseButton = true,
  closeOnInteractOutside = true,
  closeOnEscape = true,
  closeLabel = 'Close dialog',
}: AppModalProps) {
  const chakraSize = size === 'confirm' ? 'xs' : size;
  const savedScrollRef = useRef<{ winX: number; winY: number; mainTop: number } | null>(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    const mainEl = document.getElementById('main-content');
    if (open && !wasOpenRef.current) {
      savedScrollRef.current = {
        winX: window.scrollX,
        winY: window.scrollY,
        mainTop: mainEl ? mainEl.scrollTop : 0,
      };
      wasOpenRef.current = true;
      return undefined;
    }

    if (!open && wasOpenRef.current && savedScrollRef.current) {
      const snapshot = savedScrollRef.current;
      savedScrollRef.current = null;
      wasOpenRef.current = false;

      const applyScroll = () => {
        window.scrollTo({ left: snapshot.winX, top: snapshot.winY, behavior: 'auto' });
        const targetMain = document.getElementById('main-content');
        if (targetMain) {
          targetMain.scrollTop = snapshot.mainTop;
        }
      };

      const raf1 = requestAnimationFrame(() => {
        applyScroll();
        requestAnimationFrame(applyScroll);
      });
      const timer = window.setTimeout(applyScroll, 40);

      return () => {
        cancelAnimationFrame(raf1);
        window.clearTimeout(timer);
      };
    }

    wasOpenRef.current = open;
    return undefined;
  }, [open]);

  return (
    <Dialog.Root
      open={open}
      size={chakraSize}
      placement="center"
      scrollBehavior="inside"
      unmountOnExit
      closeOnInteractOutside={!loading && closeOnInteractOutside}
      closeOnEscape={!loading && closeOnEscape}
      onOpenChange={(details) => onOpenChange(details.open)}
    >
      <Portal>
        <Dialog.Backdrop zIndex="modalOverlay" style={TRANSLUCENT_SURFACES.dialogBackdrop} />
        <Dialog.Positioner zIndex="modalContent" p={{ base: '12px', md: '16px' }}>
          <Dialog.Content
            bg="#FFFFFF"
            w="full"
            maxW={{ base: MODAL_MOBILE_WIDTHS[size], md: MODAL_DESKTOP_WIDTHS[size] }}
            maxH={{ base: 'calc(100dvh - 24px)', md: 'min(90dvh, calc(100dvh - 32px))' }}
            borderRadius="16px"
            borderWidth="1px"
            borderColor="#E7EDF3"
            boxShadow={JIVNARA_SHADOWS.dialog}
            display="flex"
            flexDirection="column"
            overflow="hidden"
          >
            <Dialog.Header
              flexShrink={0}
              px={{ base: '16px', md: '24px' }}
              py={{ base: '14px', md: '16px' }}
              bg="#FFFFFF"
              borderBottomWidth="1px"
              borderColor="#E7EDF3"
              display="flex"
              alignItems="center"
              justifyContent="space-between"
              gap="3"
            >
              <HStack gap="3" alignItems="center" minW="0" flex="1">
                {icon ? (
                  <Box
                    display="inline-flex"
                    alignItems="center"
                    justifyContent="center"
                    w="36px"
                    h="36px"
                    borderRadius="10px"
                    bg="#EBF2F9"
                    color="#0F3D6E"
                    flexShrink={0}
                  >
                    {icon}
                  </Box>
                ) : null}
                <Stack gap="0.5" minW="0" flex="1">
                  <HStack gap="2.5" flexWrap="wrap" alignItems="center">
                    <Dialog.Title
                      fontSize={{ base: '1rem', md: '1.125rem' }}
                      fontWeight="700"
                      color="#0F3D6E"
                      lineHeight="1.35"
                    >
                      {title}
                    </Dialog.Title>
                    {headerBadge ?? null}
                  </HStack>
                  {description ? (
                    <Dialog.Description textStyle="bodySmall" color="#64748B" lineHeight="1.45">
                      {description}
                    </Dialog.Description>
                  ) : null}
                </Stack>
              </HStack>

              {showCloseButton ? (
                <Box flexShrink={0}>
                  <Dialog.CloseTrigger asChild>
                    <AppIconButton
                      aria-label={closeLabel}
                      size="sm"
                      variant="ghost"
                      disabled={loading}
                      icon={<LuX size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />}
                    />
                  </Dialog.CloseTrigger>
                </Box>
              ) : null}
            </Dialog.Header>

            <Dialog.Body
              flex="1"
              minH="0"
              overflowY="auto"
              overscrollBehavior="contain"
              px={{ base: '16px', md: '24px' }}
              py={{ base: '16px', md: '20px' }}
            >
              {children}
            </Dialog.Body>

            {footer ? (
              <Dialog.Footer
                flexShrink={0}
                px={{ base: '16px', md: '24px' }}
                py={{ base: '12px', md: '16px' }}
                bg="#FFFFFF"
                borderTopWidth="1px"
                borderColor="#E7EDF3"
              >
                {footer}
              </Dialog.Footer>
            ) : null}
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
}
