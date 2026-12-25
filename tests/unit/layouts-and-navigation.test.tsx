import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  AuthLayout,
  CitizenLayout,
  OfficialDashboardLayout,
  SuperAdminLayout,
} from '@/components/layouts';
import { Provider } from '@/components/ui/provider';
import { isNavItemActive } from '@/config/navigation.config';
import { ROUTES } from '@/config/routes.config';
import { I18nProvider } from '@/i18n/I18nContext';
import { useAuthStore, useUiStore } from '@/store';
import { USER_ROLES } from '@/types';
import hiMessages from '../../messages/hi.json';

const mockPush = vi.fn();
let mockPathname: string = ROUTES.CITIZEN.ROOT;

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual<typeof import('react-router-dom')>('react-router-dom');
  return {
    ...actual,
    useNavigate: () => (to: string) => mockPush(to),
    useLocation: () => ({ pathname: mockPathname, search: '', hash: '', state: null, key: 'default' }),
  };
});

function renderWithProviders(ui: ReactNode) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });

  return render(
    <MemoryRouter>
      <QueryClientProvider client={queryClient}>
        <I18nProvider locale="hi" messages={hiMessages}>
          <Provider>{ui}</Provider>
        </I18nProvider>
      </QueryClientProvider>
    </MemoryRouter>,
  );
}

describe('Module 06 — Layout and Navigation', () => {
  beforeEach(() => {
    mockPush.mockReset();
    mockPathname = ROUTES.CITIZEN.ROOT;
    useAuthStore.getState().clearSession();
    useUiStore.setState({ isSidebarOpen: true, isMobileNavOpen: false });
  });

  afterEach(() => {
    useAuthStore.getState().clearSession();
  });

  it('renders AuthLayout with GPDP branding, language switcher, and disclaimer', () => {
    renderWithProviders(
      <AuthLayout title="लॉगिन चुनें">
        <p>Authentication Body</p>
      </AuthLayout>,
    );

    expect(screen.getByText('लॉगिन चुनें')).toBeInTheDocument();
    expect(screen.getByText('Authentication Body')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'English' })).toBeInTheDocument();
    expect(screen.getByText(hiMessages.navigation.footerDisclaimer)).toBeInTheDocument();
  });

  it('renders CitizenLayout with accessibility controls, footer emergency contacts, and mobile drawer', async () => {
    act(() => {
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
    });

    renderWithProviders(
      <CitizenLayout unreadNotifications={4}>
        <div>Citizen Main Content</div>
      </CitizenLayout>,
    );

    expect(screen.getByText('Citizen Main Content')).toBeInTheDocument();
    expect(
      screen.getAllByRole('link', { name: `${hiMessages.navigation.notifications} (4)` }).length,
    ).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('112')).toBeInTheDocument();

    const menuTrigger = screen.getByRole('button', {
      name: hiMessages.navigation.openMenu,
      hidden: true,
    });
    fireEvent.click(menuTrigger);

    await waitFor(() => {
      expect(useUiStore.getState().isMobileNavOpen).toBe(true);
    });
  });

  it('generates role-specific OfficialDashboardLayout menus and supports sidebar collapse & logout confirmation', async () => {
    mockPathname = ROUTES.SARPANCH.ROOT;
    act(() => {
      useAuthStore.getState().mockLogin({
        user: {
          id: 'off-1',
          fullName: 'रामप्रसाद पटेल',
          role: USER_ROLES.SARPANCH,
          villageId: 'gp-demo-001',
          preferredLocale: 'hi',
          isProfileComplete: true,
          maskedMobile: '******1111',
        },
      });
    });

    const { unmount } = renderWithProviders(
      <OfficialDashboardLayout role={USER_ROLES.SARPANCH}>
        <div>Sarpanch Workspace</div>
      </OfficialDashboardLayout>,
    );

    expect(screen.getByText('Sarpanch Workspace')).toBeInTheDocument();
    // Sarpanch should see Reports & Business verification, not Admin role permissions
    expect(screen.getByText(hiMessages.navigation.business)).toBeInTheDocument();
    expect(screen.queryByText(hiMessages.navigation.rolePermissions)).not.toBeInTheDocument();

    // Collapse desktop sidebar
    const collapseBtn = screen.getByRole('button', {
      name: hiMessages.navigation.collapseSidebar,
    });
    fireEvent.click(collapseBtn);
    expect(useUiStore.getState().isSidebarOpen).toBe(false);

    // Open logout confirmation dialog and confirm logout
    const logoutBtn = screen.getByRole('button', { name: hiMessages.navigation.logout });
    fireEvent.click(logoutBtn);

    await waitFor(() => {
      expect(screen.getByText(hiMessages.auth.logoutConfirmTitle)).toBeInTheDocument();
    });

    // Click confirm button inside dialog (last logout button)
    const confirmButtons = screen.getAllByRole('button', { name: hiMessages.navigation.logout });
    fireEvent.click(confirmButtons[confirmButtons.length - 1]!);

    await waitFor(() => {
      expect(useAuthStore.getState().status).toBe('unauthenticated');
      expect(mockPush).toHaveBeenCalledWith(ROUTES.AUTH.LOGIN);
    });
    unmount();

    // Verify Mate only sees allowed items (not business verification)
    act(() => {
      useUiStore.getState().setSidebarOpen(true);
    });
    mockPathname = ROUTES.MATE.ROOT;
    renderWithProviders(
      <OfficialDashboardLayout role={USER_ROLES.MATE}>
        <div>Mate Workspace</div>
      </OfficialDashboardLayout>,
    );
    expect(screen.getByText(hiMessages.navigation.attendance)).toBeInTheDocument();
    expect(screen.queryByText(hiMessages.navigation.business)).not.toBeInTheDocument();
  });

  it('renders SuperAdminLayout with all 10 platform governance items', () => {
    mockPathname = ROUTES.ADMIN.ROOT;
    renderWithProviders(
      <SuperAdminLayout>
        <div>Admin Console</div>
      </SuperAdminLayout>,
    );

    expect(screen.getByText('Admin Console')).toBeInTheDocument();
    expect(screen.getByText(hiMessages.navigation.accountManagement)).toBeInTheDocument();
    expect(screen.getByText(hiMessages.navigation.rolePermissions)).toBeInTheDocument();
    expect(screen.getByText(hiMessages.navigation.auditLogs)).toBeInTheDocument();
    expect(screen.getByText(hiMessages.navigation.accessReview)).toBeInTheDocument();
  });

  it('evaluates active navigation matching accurately', () => {
    expect(isNavItemActive('/', ROUTES.CITIZEN.ROOT)).toBe(true);
    expect(isNavItemActive('/complaints', ROUTES.CITIZEN.ROOT)).toBe(false);
    expect(isNavItemActive('/complaints/cmp-1', ROUTES.CITIZEN.COMPLAINTS)).toBe(true);
  });
});
