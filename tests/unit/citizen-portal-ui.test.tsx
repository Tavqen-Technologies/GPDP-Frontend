import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import type { ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { FontSizeControl, LanguageSwitcher, SkipToContent } from '@/components/accessibility';
import { Provider } from '@/components/ui/provider';
import { CitizenLoginFlow } from '@/features/auth';
import { CitizenHomepageView } from '@/features/dashboard';
import { NotificationCenterView } from '@/features/notifications';
import { DEMO_PHONE_PRESETS, DEMO_VALID_OTP, resetMockDb } from '@/mocks/data/mock-db';
import { useAuthStore, usePreferenceStore } from '@/store';
import { USER_ROLES } from '@/types';
import hiMessages from '../../messages/hi.json';

const mockPush = vi.fn();
const mockRefresh = vi.fn();

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: mockPush,
    replace: vi.fn(),
    refresh: mockRefresh,
    back: vi.fn(),
  }),
  usePathname: () => '/',
}));

function renderPortalUi(ui: ReactNode) {
  const client = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });

  return render(
    <QueryClientProvider client={client}>
      <NextIntlClientProvider locale="hi" messages={hiMessages}>
        <Provider>{ui}</Provider>
      </NextIntlClientProvider>
    </QueryClientProvider>,
  );
}

describe('Citizen Portal UI Verification (Modules 05-20)', () => {
  beforeEach(() => {
    resetMockDb();
    mockPush.mockReset();
    mockRefresh.mockReset();
    useAuthStore.getState().clearSession();
    usePreferenceStore.getState().resetPreferences();
  });

  afterEach(() => {
    resetMockDb();
    useAuthStore.getState().clearSession();
  });

  it('supports SkipToContent, LanguageSwitcher, and FontSizeControl scaling', () => {
    renderPortalUi(
      <div>
        <SkipToContent />
        <FontSizeControl />
        <LanguageSwitcher />
      </div>,
    );

    expect(
      screen.getByRole('link', { name: hiMessages.accessibility.skipToContent }),
    ).toHaveAttribute('href', '#main-content');

    fireEvent.click(screen.getByRole('button', { name: hiMessages.accessibility.increaseFont }));
    expect(usePreferenceStore.getState().fontSize).toBe('lg');
    expect(document.documentElement.dataset.fontScale).toBe('lg');

    fireEvent.click(screen.getByRole('button', { name: 'English' }));
    expect(usePreferenceStore.getState().locale).toBe('en');
    expect(mockRefresh).toHaveBeenCalledTimes(1);
  });

  it('completes Citizen OTP login flow from mobile entry to / redirect', async () => {
    renderPortalUi(<CitizenLoginFlow />);

    const mobileField = screen.getByLabelText(new RegExp(hiMessages.auth.mobileLabel));
    fireEvent.change(mobileField, { target: { value: DEMO_PHONE_PRESETS.EXISTING_CITIZEN } });
    fireEvent.click(screen.getByRole('button', { name: hiMessages.auth.sendOtp }));

    await waitFor(() => {
      expect(screen.getByText(/\*+3210/)).toBeInTheDocument();
    });

    const otpInputs = screen.getAllByRole('textbox');
    DEMO_VALID_OTP.split('').forEach((digit, idx) => {
      fireEvent.change(otpInputs[idx]!, { target: { value: digit } });
    });

    fireEvent.click(screen.getByRole('button', { name: hiMessages.auth.verifyAndContinue }));
    await waitFor(() => {
      expect(useAuthStore.getState().status).toBe('authenticated');
      expect(mockPush).toHaveBeenCalledWith('/');
    });
  });

  it('renders Citizen Homepage with personalized greeting, 6 quick services, stats, and global search', async () => {
    useAuthStore.getState().mockLogin({
      user: {
        id: 'usr-demo-citizen-001',
        fullName: 'श्याम प्रसाद (डेमो)',
        role: USER_ROLES.CITIZEN,
        villageId: 'gp-demo-001',
        wardNumber: '04',
        preferredLocale: 'hi',
        isProfileComplete: true,
        maskedMobile: '******3210',
      },
    });

    renderPortalUi(<CitizenHomepageView />);

    await waitFor(() => {
      expect(screen.getByText(/नमस्ते श्याम प्रसाद \(डेमो\) जी/)).toBeInTheDocument();
    });

    // Verify all 6 quick service cards appear
    expect(screen.getAllByText('शिकायत दर्ज करें').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('मेरी शिकायतें / स्थिति')).toBeInTheDocument();
    expect(screen.getAllByText('ताज़ा सूचनाएं').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('ग्राम सभा बैठक')).toBeInTheDocument();
    expect(screen.getByText('सरकारी योजनाएं')).toBeInTheDocument();
    expect(screen.getByText('पंचायत सदस्य व संपर्क')).toBeInTheDocument();

    // Verify village stats from mock DB
    expect(screen.getByText('4,250')).toBeInTheDocument();
    expect(screen.getByText('840')).toBeInTheDocument();

    // Verify global search returns matches
    const searchInput = screen.getByPlaceholderText(hiMessages.citizen.globalSearchPlaceholder);
    fireEvent.change(searchInput, { target: { value: 'खरीफ' } });
    await waitFor(() => {
      expect(screen.getAllByText(/खरीफ बीज वितरण/).length).toBeGreaterThanOrEqual(1);
    });
  });

  it('renders public Citizen Homepage at / when logged out with login CTA and no private leaks', async () => {
    renderPortalUi(<CitizenHomepageView />);

    await waitFor(() => {
      expect(screen.getByText('4,250')).toBeInTheDocument();
    });

    const loginLink = screen.getByRole('link', { name: hiMessages.navigation.signIn });
    expect(loginLink).toHaveAttribute('href', '/login');
    expect(screen.queryByText(/नमस्ते श्याम/)).not.toBeInTheDocument();
  });

  it('renders Notification Center and marks notifications read', async () => {
    useAuthStore.getState().mockLogin({
      user: {
        id: 'usr-demo-citizen-001',
        fullName: 'श्याम प्रसाद (डेमो)',
        role: USER_ROLES.CITIZEN,
        villageId: 'gp-demo-001',
        wardNumber: '04',
        preferredLocale: 'hi',
        isProfileComplete: true,
        maskedMobile: '******3210',
      },
    });

    renderPortalUi(<NotificationCenterView />);

    await waitFor(() => {
      expect(screen.getAllByText(/CMP-2026-00101 अद्यतन/).length).toBeGreaterThanOrEqual(1);
    });

    fireEvent.click(screen.getByRole('button', { name: hiMessages.notifications.markAllRead }));
    await waitFor(() => {
      expect(screen.getByText(`${hiMessages.notifications.title} (0)`)).toBeInTheDocument();
    });
  });
});
