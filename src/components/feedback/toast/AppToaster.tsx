import { createToaster, Portal, Spinner, Stack, Toast, Toaster } from '@chakra-ui/react';

export const appToaster = createToaster({
  placement: 'bottom-end',
  offsets: { top: '80px', right: '16px', bottom: '80px', left: '16px' },
  pauseOnPageIdle: true,
  max: 3,
});

export interface NotifyOptions {
  id?: string;
  title: string;
  description?: string;
  duration?: number;
  actionLabel?: string;
  onAction?: () => void;
}

function showToast(
  type: 'success' | 'error' | 'warning' | 'info' | 'loading',
  options: NotifyOptions,
) {
  const dedupeId = options.id ?? `${type}:${options.title}:${options.description ?? ''}`;
  if (appToaster.isVisible(dedupeId)) {
    return dedupeId;
  }

  return appToaster.create({
    id: dedupeId,
    type,
    title: options.title,
    description: options.description,
    duration: options.duration ?? (type === 'error' ? 6000 : 4000),
    closable: type !== 'loading',
    action:
      options.actionLabel && options.onAction
        ? {
            label: options.actionLabel,
            onClick: options.onAction,
          }
        : undefined,
  });
}

export const notify = {
  success: (options: NotifyOptions) => showToast('success', options),
  error: (options: NotifyOptions) => showToast('error', options),
  warning: (options: NotifyOptions) => showToast('warning', options),
  info: (options: NotifyOptions) => showToast('info', options),
  loading: (options: NotifyOptions) => showToast('loading', options),
  dismiss: (id?: string) => appToaster.dismiss(id),
};

export function AppToaster() {
  return (
    <Portal>
      <Toaster toaster={appToaster} insetInline={{ mdDown: '4' }} zIndex="toast">
        {(toast) => (
          <Toast.Root width={{ md: 'sm' }}>
            {toast.type === 'loading' ? (
              <Spinner size="sm" color="action.primary" />
            ) : (
              <Toast.Indicator />
            )}
            <Stack gap="1" flex="1" maxWidth="100%">
              {toast.title ? <Toast.Title>{toast.title}</Toast.Title> : null}
              {toast.description ? (
                <Toast.Description>{toast.description}</Toast.Description>
              ) : null}
            </Stack>
            {toast.action ? <Toast.ActionTrigger>{toast.action.label}</Toast.ActionTrigger> : null}
            {toast.closable ? <Toast.CloseTrigger /> : null}
          </Toast.Root>
        )}
      </Toaster>
    </Portal>
  );
}
