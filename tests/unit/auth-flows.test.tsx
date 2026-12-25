import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Provider } from '@/components/ui/provider';
import { ROUTES } from '@/config/routes.config';
import {
  AdminSignInForm,
  AuthRouteGuard,
  CompleteProfileForm,
  LoginExperience,
  OfficialInvitationFlow,
} from '@/features/auth';
import { I18nProvider } from '@/i18n/I18nContext';
import {
  DEMO_EXPIRED_OTP,
  DEMO_PHONE_PRESETS,
  DEMO_VALID_OTP,
  resetMockDb,
} from '@/mocks/data/mock-db';
import { useAuthStore } from '@/store';
import { USER_ROLES } from '@/types';
import hiMessages from '../../messages/hi.json';

const mockPush = vi.fn();
const mockReplace = vi.fn();
let mockPathname = '/login';

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual<typeof import('react-router-dom')>('react-router-dom');
  return {
    ...actual,
    useNavigate: () => (to: string, opts?: { replace?: boolean }) =>
      opts?.replace ? mockReplace(to) : mockPush(to),
    useLocation: () => ({ pathname: mockPathname, search: '', hash: '', state: null, key: 'default' }),
    useSearchParams: () => [new URLSearchParams(), vi.fn()],
  };
});

function renderWithProviders(ui: ReactNode) {
  return render(
    <MemoryRouter>
      <I18nProvider locale="hi" messages={hiMessages}>
        <Provider>{ui}</Provider>
      </I18nProvider>
    </MemoryRouter>,
  );
}

describe('Module 08 — Authentication and Role Management', () => {
  beforeEach(() => {
    resetMockDb();
    useAuthStore.getState().clearSession();
    mockPush.mockReset();
    mockReplace.mockReset();
    mockPathname = '/login';
  });

  afterEach(() => {
    resetMockDb();
    useAuthStore.getState().clearSession();
  });

  it('renders unified login with exact two primary tabs (Citizen and Official / Staff) and switches flows', () => {
    renderWithProviders(<LoginExperience />);

    expect(screen.getByText(hiMessages.auth.welcomeHeading)).toBeInTheDocument();
    const citizenTab = screen.getByRole('tab', { name: hiMessages.auth.citizenLogin });
    const officialTab = screen.getByRole('tab', { name: hiMessages.auth.officialLogin });
    expect(citizenTab).toHaveAttribute('aria-selected', 'true');
    expect(officialTab).toHaveAttribute('aria-selected', 'false');

    fireEvent.click(officialTab);
    expect(officialTab).toHaveAttribute('aria-selected', 'true');
  });

  it('completes existing citizen OTP login and handles invalid/expired OTP states', async () => {
    renderWithProviders(<LoginExperience initialFlow="CITIZEN" />);

    const mobileInput = screen.getByLabelText(new RegExp(hiMessages.auth.mobileLabel));
    fireEvent.change(mobileInput, { target: { value: DEMO_PHONE_PRESETS.EXISTING_CITIZEN } });
    fireEvent.click(screen.getByRole('button', { name: hiMessages.auth.sendOtp }));

    await waitFor(() => {
      expect(screen.getByText(/\*+3210/)).toBeInTheDocument();
    });

    const otpDigits = screen.getAllByRole('textbox');
    expect(otpDigits).toHaveLength(6);

    // 1. Invalid OTP
    '999999'.split('').forEach((digit, idx) => {
      fireEvent.change(otpDigits[idx]!, { target: { value: digit } });
    });
    fireEvent.click(screen.getByRole('button', { name: hiMessages.auth.verifyAndContinue }));
    await waitFor(() => {
      expect(screen.getByText(hiMessages.auth.invalidOtpError)).toBeInTheDocument();
    });

    // 2. Expired OTP
    DEMO_EXPIRED_OTP.split('').forEach((digit, idx) => {
      fireEvent.change(otpDigits[idx]!, { target: { value: digit } });
    });
    fireEvent.click(screen.getByRole('button', { name: hiMessages.auth.verifyAndContinue }));
    await waitFor(() => {
      expect(screen.getByText(hiMessages.auth.otpExpiredError)).toBeInTheDocument();
    });

    // 3. Valid OTP
    DEMO_VALID_OTP.split('').forEach((digit, idx) => {
      fireEvent.change(otpDigits[idx]!, { target: { value: digit } });
    });
    fireEvent.click(screen.getByRole('button', { name: hiMessages.auth.verifyAndContinue }));

    await waitFor(() => {
      expect(useAuthStore.getState().status).toBe('authenticated');
      expect(useAuthStore.getState().activeRole).toBe(USER_ROLES.CITIZEN);
      expect(mockPush).toHaveBeenCalledWith(ROUTES.CITIZEN.ROOT);
    });
  });

  it('routes new citizen to complete-profile and updates profile successfully', async () => {
    const { unmount } = renderWithProviders(<LoginExperience initialFlow="CITIZEN" />);

    fireEvent.change(screen.getByLabelText(new RegExp(hiMessages.auth.mobileLabel)), {
      target: { value: DEMO_PHONE_PRESETS.NEW_CITIZEN },
    });
    fireEvent.click(screen.getByRole('button', { name: hiMessages.auth.sendOtp }));

    await waitFor(() => {
      expect(screen.getByText(/\*+3299/)).toBeInTheDocument();
    });

    const otpDigits = screen.getAllByRole('textbox');
    DEMO_VALID_OTP.split('').forEach((digit, idx) => {
      fireEvent.change(otpDigits[idx]!, { target: { value: digit } });
    });
    fireEvent.click(screen.getByRole('button', { name: hiMessages.auth.verifyAndContinue }));

    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith(ROUTES.AUTH.COMPLETE_PROFILE);
    });
    unmount();

    renderWithProviders(<CompleteProfileForm />);
    fireEvent.change(screen.getByLabelText(new RegExp(hiMessages.auth.fullNameLabel)), {
      target: { value: 'नया नागरिक डेमो' },
    });
    fireEvent.click(screen.getByRole('button', { name: hiMessages.auth.saveAndContinue }));

    await waitFor(() => {
      expect(screen.getByText(hiMessages.auth.profileSuccessTitle)).toBeInTheDocument();
      expect(useAuthStore.getState().user?.fullName).toBe('नया नागरिक डेमो');
    });
  });

  it('verifies official invitation states: approved, pending, denied, and expired', async () => {
    renderWithProviders(<OfficialInvitationFlow />);
    const codeInput = screen.getByLabelText(new RegExp(hiMessages.auth.invitationCodeLabel));
    const submitBtn = screen.getByRole('button', { name: hiMessages.auth.verifyInvitation });

    // Expired
    fireEvent.change(codeInput, { target: { value: 'INV-EXPIRED-2026' } });
    fireEvent.click(submitBtn);
    await waitFor(() => {
      expect(screen.getByText(hiMessages.auth.expiredInvitationError)).toBeInTheDocument();
    });

    // Denied
    fireEvent.change(codeInput, { target: { value: 'INV-DENIED-2026' } });
    fireEvent.click(submitBtn);
    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith(ROUTES.ACCESS_DENIED);
    });

    // Pending
    fireEvent.change(codeInput, { target: { value: 'INV-PENDING-2026' } });
    fireEvent.click(submitBtn);
    await waitFor(() => {
      expect(useAuthStore.getState().status).toBe('pending_verification');
      expect(mockPush).toHaveBeenCalledWith(ROUTES.AUTH.ACCESS_PENDING);
    });

    // Approved
    fireEvent.change(codeInput, { target: { value: 'INV-SARPANCH-2026' } });
    fireEvent.click(submitBtn);
    await waitFor(() => {
      expect(screen.getByText(hiMessages.auth.appointmentVerified)).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: hiMessages.auth.proceedToDashboard }));
    expect(useAuthStore.getState().activeRole).toBe(USER_ROLES.SARPANCH);
    expect(mockPush).toHaveBeenCalledWith(ROUTES.SARPANCH.ROOT);
  });

  it('handles AdminSignInForm valid/invalid flows and AuthRouteGuard enforcement', async () => {
    const { unmount } = renderWithProviders(<AdminSignInForm />);

    fireEvent.change(screen.getByLabelText(new RegExp(hiMessages.auth.adminIdLabel)), {
      target: { value: 'invalid@tavqen.demo' },
    });
    fireEvent.change(screen.getByLabelText(new RegExp(hiMessages.auth.passcodeLabel)), {
      target: { value: 'invalid-demo' },
    });
    fireEvent.click(screen.getByRole('button', { name: hiMessages.auth.adminLogin }));

    await waitFor(() => {
      expect(screen.getByText(hiMessages.auth.invalidAdminCredentials)).toBeInTheDocument();
    });

    fireEvent.change(screen.getByLabelText(new RegExp(hiMessages.auth.adminIdLabel)), {
      target: { value: 'admin@gmail.com' },
    });
    fireEvent.change(screen.getByLabelText(new RegExp(hiMessages.auth.passcodeLabel)), {
      target: { value: 'AdminDemo@123' },
    });
    fireEvent.click(screen.getByRole('button', { name: hiMessages.auth.adminLogin }));

    await waitFor(() => {
      expect(useAuthStore.getState().activeRole).toBe(USER_ROLES.TAVQEN_ADMIN);
      expect(mockPush).toHaveBeenCalledWith(ROUTES.ADMIN.DASHBOARD);
    });
    unmount();

    // Guard blocks Citizen from /sarpanch
    mockPathname = ROUTES.SARPANCH.ROOT;
    useAuthStore.getState().mockLogin({
      user: {
        id: 'c1',
        fullName: 'Citizen Demo',
        role: USER_ROLES.CITIZEN,
        villageId: 'gp-demo-001',
        preferredLocale: 'hi',
        isProfileComplete: true,
        maskedMobile: '******1111',
      },
    });
    renderWithProviders(
      <AuthRouteGuard requiredRole={USER_ROLES.SARPANCH}>
        <div>Protected Sarpanch View</div>
      </AuthRouteGuard>,
    );
    expect(screen.queryByText('Protected Sarpanch View')).not.toBeInTheDocument();
    await waitFor(() => {
      expect(mockReplace).toHaveBeenCalledWith(ROUTES.UNAUTHORIZED);
    });
  });
});
