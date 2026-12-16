import { notify } from '@/components/feedback/toast';

export async function shareOrCopyLink({
  title,
  text,
  path,
  copiedMessage,
}: {
  title: string;
  text?: string;
  path?: string;
  copiedMessage: string;
}): Promise<void> {
  if (typeof window === 'undefined') return;
  const shareUrl = path ? new URL(path, window.location.origin).toString() : window.location.href;

  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share({ title, text, url: shareUrl });
      return;
    } catch {
      // Fall back to clipboard if user cancels or platform rejects share
    }
  }

  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(shareUrl);
    }
    notify.success({ title: copiedMessage, description: shareUrl });
  } catch {
    notify.info({ title: copiedMessage, description: shareUrl });
  }
}
