import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import type { ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GPDPBrandLoader } from '@/components/common/GPDPBrandLoader';
import { Provider } from '@/components/ui/provider';
import { ROUTES } from '@/config/routes.config';
import {
  DemoPortalView,
  PORTAL_ROLE_METADATA,
  type PortalRoleSlug,
  RoleDashboardView,
  RoleLoginView,
  RoleModuleView,
  RolePortalLayout,
  RoleRouteGuard,
} from '@/features/portals';
import { resetCrossRoleMockDb } from '@/features/portals/data/cross-role-mock-db';
import { resetSarpanchMockDb } from '@/features/sarpanch/data/sarpanch-mock-db';
import { MOCK_ROLE_ACCOUNTS, resetMockDb } from '@/mocks/data/mock-db';
import { useAuthStore, useUiStore } from '@/store';
import { USER_ROLES } from '@/types';
import hiMessages from '../../messages/hi.json';

const mockPush = vi.fn();
const mockReplace = vi.fn();
let mockPathname = '/sachiv/dashboard';

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: mockPush,
    replace: mockReplace,
    refresh: vi.fn(),
    back: vi.fn(),
  }),
  usePathname: () => mockPathname,
  useSearchParams: () => new URLSearchParams(),
}));

function renderPortalUi(ui: ReactNode) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <NextIntlClientProvider locale="hi" messages={hiMessages}>
        <Provider>{ui}</Provider>
      </NextIntlClientProvider>
    </QueryClientProvider>,
  );
}

describe('All 9 Remaining Role Portals + /demo Hub', () => {
  beforeEach(() => {
    resetMockDb();
    resetSarpanchMockDb();
    resetCrossRoleMockDb();
    useAuthStore.getState().clearSession();
    useUiStore.setState({ isSidebarOpen: true, isMobileNavOpen: false });
    mockPush.mockReset();
    mockReplace.mockReset();
    mockPathname = '/sachiv/dashboard';
  });

  afterEach(() => {
    useAuthStore.getState().clearSession();
  });

  it('renders /demo hub with all 11 GPDP roles and allows quick switching', () => {
    renderPortalUi(<DemoPortalView />);

    expect(screen.getByText('नागरिक')).toBeInTheDocument();
    expect(screen.getByText('सरपंच')).toBeInTheDocument();
    expect(screen.getByText('ग्राम पंचायत सचिव')).toBeInTheDocument();
    expect(screen.getByText('उप-सरपंच')).toBeInTheDocument();
    expect(screen.getByText('सहायक सचिव')).toBeInTheDocument();
    expect(screen.getByText('वार्ड पंच')).toBeInTheDocument();
    expect(screen.getByText('ग्राम कोटवार')).toBeInTheDocument();
    expect(screen.getByText('मनरेगा मेट')).toBeInTheDocument();
    expect(screen.getByText('ग्राम रोजगार सहायक (GRS)')).toBeInTheDocument();
    expect(screen.getByText('स्थानीय व्यवसाय स्वामी')).toBeInTheDocument();
    expect(screen.getByText('TAVQEN सुपर एडमिन')).toBeInTheDocument();

    const quickLoginButtons = screen.getAllByRole('button', { name: /त्वरित प्रवेश/i });
    expect(quickLoginButtons).toHaveLength(11);

    fireEvent.click(quickLoginButtons[2]!); // Sachiv
    expect(useAuthStore.getState().activeRole).toBe(USER_ROLES.SACHIV);
    expect(mockPush).toHaveBeenCalledWith(ROUTES.SACHIV.DASHBOARD);

    fireEvent.click(quickLoginButtons[3]!); // Up-Sarpanch
    expect(useAuthStore.getState().activeRole).toBe(USER_ROLES.UP_SARPANCH);
  });

  it('enforces RoleRouteGuard unauthenticated and cross-role boundaries', async () => {
    renderPortalUi(
      <RoleRouteGuard roleSlug="grs">
        <div>GRS Protected Content</div>
      </RoleRouteGuard>,
    );

    expect(screen.queryByText('GRS Protected Content')).not.toBeInTheDocument();
    await waitFor(() => {
      expect(mockReplace).toHaveBeenCalledWith('/grs?reason=session_expired');
    });

    mockReplace.mockReset();
    act(() => {
      useAuthStore.getState().mockLogin({
        user: MOCK_ROLE_ACCOUNTS[USER_ROLES.CITIZEN],
        role: USER_ROLES.CITIZEN,
      });
    });

    renderPortalUi(
      <RoleRouteGuard roleSlug="admin">
        <div>Admin Protected Content</div>
      </RoleRouteGuard>,
    );

    await waitFor(() => {
      expect(mockReplace).toHaveBeenCalledWith(ROUTES.ADMIN.ACCESS_DENIED);
    });
  });

  it('authenticates Sachiv via official invitation flow and navigates to /sachiv/dashboard', async () => {
    mockPathname = '/sachiv';
    renderPortalUi(<RoleLoginView roleSlug="sachiv" />);

    fireEvent.click(screen.getByRole('button', { name: /फ़ॉर्म भरें/i }));
    fireEvent.click(screen.getByRole('button', { name: /सत्यापित करें और डैशबोर्ड खोलें/i }));

    await waitFor(() => {
      expect(useAuthStore.getState().status).toBe('authenticated');
      expect(useAuthStore.getState().activeRole).toBe(USER_ROLES.SACHIV);
      expect(mockPush).toHaveBeenCalledWith(ROUTES.SACHIV.DASHBOARD);
    });
  });

  it('authenticates Business Owner with mobile + OTP and Admin via Admin credentials', async () => {
    mockPathname = '/business';
    const { unmount } = renderPortalUi(<RoleLoginView roleSlug="business" />);
    fireEvent.click(screen.getByRole('button', { name: /फ़ॉर्म भरें/i }));
    fireEvent.click(screen.getByRole('button', { name: /लॉगिन \/ पंजीकरण जारी रखें/i }));

    await waitFor(() => {
      expect(useAuthStore.getState().activeRole).toBe(USER_ROLES.BUSINESS_OWNER);
      expect(mockPush).toHaveBeenCalledWith(ROUTES.BUSINESS.DASHBOARD);
    });

    unmount();
    useAuthStore.getState().clearSession();
    mockPush.mockReset();
    mockPathname = '/admin';

    renderPortalUi(<RoleLoginView roleSlug="admin" />);
    fireEvent.click(screen.getByRole('button', { name: /फ़ॉर्म भरें/i }));
    fireEvent.click(screen.getByRole('button', { name: /एडमिन कंसोल में प्रवेश करें/i }));

    await waitFor(() => {
      expect(useAuthStore.getState().activeRole).toBe(USER_ROLES.TAVQEN_ADMIN);
      expect(mockPush).toHaveBeenCalledWith(ROUTES.ADMIN.DASHBOARD);
    });
  });

  it('renders RoleDashboardView, interactive RoleModuleView, and RolePortalLayout across roles', async () => {
    const rolesToCheck: PortalRoleSlug[] = ['up-sarpanch', 'kotwar', 'mate', 'admin'];
    for (const slug of rolesToCheck) {
      const meta = PORTAL_ROLE_METADATA[slug];
      mockPathname = meta.dashboardRoute;
      act(() => {
        useAuthStore.getState().mockLogin({ user: MOCK_ROLE_ACCOUNTS[meta.role], role: meta.role });
      });

      const { unmount } = renderPortalUi(
        <RolePortalLayout roleSlug={slug}>
          <RoleDashboardView roleSlug={slug} />
        </RolePortalLayout>,
      );

      await waitFor(() => {
        expect(screen.getByText(new RegExp(MOCK_ROLE_ACCOUNTS[meta.role].fullName))).toBeInTheDocument();
      });
      unmount();
    }
  });

  it('renders interactive MGNREGA Attendance Matrix for Mate and Role Matrix for Admin', async () => {
    act(() => {
      useAuthStore.getState().mockLogin({ user: MOCK_ROLE_ACCOUNTS[USER_ROLES.MATE], role: USER_ROLES.MATE });
    });
    const { unmount } = renderPortalUi(<RoleModuleView roleSlug="mate" moduleSlug="attendance" />);
    await waitFor(() => {
      expect(screen.getByText('कविता मसराम')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /पूरी शीट GRS को भेजें/i })).toBeInTheDocument();
    });
    unmount();

    act(() => {
      useAuthStore.getState().mockLogin({ user: MOCK_ROLE_ACCOUNTS[USER_ROLES.TAVQEN_ADMIN], role: USER_ROLES.TAVQEN_ADMIN });
    });
    renderPortalUi(<RoleModuleView roleSlug="admin" moduleSlug="roles" />);
    await waitFor(() => {
      expect(screen.getByText(/11 भूमिकाएं एवं डिनाय-बाय-डिफ़ॉल्ट अनुमति मैट्रिक्स/i)).toBeInTheDocument();
    });
  });

  it('renders custom GPDPBrandLoader with Hindi & English branding and accessible status semantics', () => {
    const { unmount } = renderPortalUi(<GPDPBrandLoader fullScreen />);
    const loader = screen.getByRole('status');
    expect(loader).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByText('ग्राम पंचायत डिजिटल प्लेटफ़ॉर्म')).toBeInTheDocument();
    expect(screen.getByText('लोड हो रहा है...')).toBeInTheDocument();
    unmount();

    renderPortalUi(<GPDPBrandLoader fullScreen={false} localeOverride="en" />);
    expect(screen.getByText('Gram Panchayat Digital Platform')).toBeInTheDocument();
    expect(screen.getByText('Loading...')).toBeInTheDocument();
  });
});
