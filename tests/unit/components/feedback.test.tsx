import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { AppAlert } from '@/components/feedback/alert';
import { ConfirmDialog } from '@/components/feedback/confirm-dialog';
import { EmptyState } from '@/components/feedback/empty-state';
import { ErrorState } from '@/components/feedback/error-state';
import { AppModal } from '@/components/feedback/modal';
import { OfflineState } from '@/components/feedback/offline-state';
import { AppButton } from '@/components/ui/button';
import { AppProviders } from '@/providers/app-providers';

function ModalHarness() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <AppButton onClick={() => setOpen(true)}>मॉडल खोलें</AppButton>
      <AppModal open={open} onOpenChange={setOpen} title="सूचना विवरण" closeLabel="बंद करें">
        <p>मॉडल सामग्री</p>
      </AppModal>
    </>
  );
}

describe('Batch 4 Feedback, Modal & ConfirmDialog', () => {
  it('opens and closes AppModal', async () => {
    render(
      <AppProviders>
        <ModalHarness />
      </AppProviders>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'मॉडल खोलें' }));
    expect(await screen.findByText('सूचना विवरण')).toBeInTheDocument();
    expect(screen.getByText('मॉडल सामग्री')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'बंद करें' }));
    await waitFor(() => {
      const dialog = screen.queryByRole('dialog');
      if (dialog) {
        expect(dialog).toHaveAttribute('data-state', 'closed');
      } else {
        expect(dialog).not.toBeInTheDocument();
      }
    });
  });

  it('calls ConfirmDialog onConfirm once and closes dialog', async () => {
    const onConfirm = vi.fn(async () => {
      await new Promise((resolve) => setTimeout(resolve, 20));
    });
    const onOpenChange = vi.fn();

    render(
      <AppProviders>
        <ConfirmDialog
          open={true}
          onOpenChange={onOpenChange}
          title="हटाने की पुष्टि करें"
          description="क्या आप इस दस्तावेज़ को हटाना चाहते हैं?"
          confirmLabel="हाँ, हटाएं"
          cancelLabel="रद्द करें"
          danger
          onConfirm={onConfirm}
        />
      </AppProviders>,
    );

    const confirmBtn = screen.getByRole('button', { name: 'हाँ, हटाएं' });
    fireEvent.click(confirmBtn);
    fireEvent.click(confirmBtn);

    await waitFor(() => {
      expect(onConfirm).toHaveBeenCalledTimes(1);
      expect(onOpenChange).toHaveBeenCalledWith(false);
    });
  });

  it('renders ErrorState retry callback, EmptyState, OfflineState, and AppAlert', () => {
    const onRetry = vi.fn();
    render(
      <AppProviders>
        <ErrorState
          title="डेटा लोड नहीं हुआ"
          description="कृपया पुनः प्रयास करें।"
          retryLabel="पुनः प्रयास करें"
          onRetry={onRetry}
        />
        <OfflineState title="इंटरनेट उपलब्ध नहीं" description="नेटवर्क जांचें।" />
        <EmptyState title="कोई सूचना उपलब्ध नहीं है" />
        <AppAlert status="success" description="शिकायत सफलतापूर्वक दर्ज हुई" />
      </AppProviders>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'पुनः प्रयास करें' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
    expect(screen.getByText('इंटरनेट उपलब्ध नहीं')).toBeInTheDocument();
    expect(screen.getByText('कोई सूचना उपलब्ध नहीं है')).toBeInTheDocument();
    expect(screen.getByText('शिकायत सफलतापूर्वक दर्ज हुई')).toBeInTheDocument();
  });
});
