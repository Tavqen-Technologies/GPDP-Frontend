import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SarpanchLayout } from '@/components/layouts';
import { Provider } from '@/components/ui/provider';
import { ROUTES } from '@/config/routes.config';
import { SarpanchApprovalDetailView } from '@/features/sarpanch/components/SarpanchApprovalsView';
import { SarpanchLoginView } from '@/features/sarpanch/components/SarpanchAuthViews';
import { SarpanchBudgetReconciliationView } from '@/features/sarpanch/components/SarpanchBudgetView';
import { SarpanchDashboardView } from '@/features/sarpanch/components/SarpanchDashboardView';
import { SarpanchNoticeDetailView } from '@/features/sarpanch/components/SarpanchNoticesView';
import { SarpanchRouteGuard } from '@/features/sarpanch/components/SarpanchRouteGuard';
import { resetSarpanchMockDb } from '@/features/sarpanch/data/sarpanch-mock-db';
import { sarpanchService } from '@/features/sarpanch/services/sarpanch.service';
import { I18nProvider } from '@/i18n/I18nContext';
import { MOCK_ROLE_ACCOUNTS } from '@/mocks/data/mock-db';
import { useAuthStore, useUiStore } from '@/store';
import { USER_ROLES } from '@/types';
import hiMessages from '../../messages/hi.json';

const mockPush = vi.fn();
const mockReplace = vi.fn();
let mockPathname: string = ROUTES.SARPANCH.DASHBOARD;

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual<typeof import('react-router-dom')>('react-router-dom');
  return {
    ...actual,
    useNavigate: () => (to: string, opts?: { replace?: boolean }) =>
      opts?.replace ? mockReplace(to) : mockPush(to),
    useLocation: () => ({ pathname: mockPathname, search: '', hash: '', state: null, key: 'default' }),
  };
});

function renderSarpanchUi(ui: ReactNode) {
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

describe('Sarpanch Portal — Redesign & Feature Flows', () => {
  beforeEach(() => {
    mockPush.mockReset();
    mockReplace.mockReset();
    mockPathname = ROUTES.SARPANCH.DASHBOARD;
    resetSarpanchMockDb();
    useAuthStore.getState().clearSession();
    useUiStore.setState({ isSidebarOpen: true, isMobileNavOpen: false });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    useAuthStore.getState().clearSession();
  });

  it('redirects authenticated SARPANCH on /sarpanch directly to /sarpanch/dashboard', async () => {
    act(() => {
      useAuthStore.getState().mockLogin({
        user: MOCK_ROLE_ACCOUNTS[USER_ROLES.SARPANCH],
        role: USER_ROLES.SARPANCH,
      });
    });

    renderSarpanchUi(<SarpanchLoginView />);

    await waitFor(() => {
      expect(mockReplace).toHaveBeenCalledWith(ROUTES.SARPANCH.DASHBOARD);
    });
  });

  it('enforces SarpanchRouteGuard for unauthenticated and wrong-role sessions', async () => {
    renderSarpanchUi(
      <SarpanchRouteGuard>
        <div>Protected Dashboard Content</div>
      </SarpanchRouteGuard>,
    );

    await waitFor(() => {
      expect(mockReplace).toHaveBeenCalledWith(ROUTES.AUTH.LOGIN);
    });
    expect(screen.queryByText('Protected Dashboard Content')).toBeNull();

    mockReplace.mockReset();
    act(() => {
      useAuthStore.getState().mockLogin({
        user: MOCK_ROLE_ACCOUNTS[USER_ROLES.SACHIV],
        role: USER_ROLES.SACHIV,
      });
    });

    renderSarpanchUi(
      <SarpanchRouteGuard>
        <div>Protected Dashboard Content</div>
      </SarpanchRouteGuard>,
    );

    await waitFor(() => {
      expect(mockReplace).toHaveBeenCalledWith(ROUTES.UNAUTHORIZED);
    });
  });

  it('renders SarpanchLayout with pastel theme attribute and core sidebar links', () => {
    act(() => {
      useAuthStore.getState().mockLogin({
        user: MOCK_ROLE_ACCOUNTS[USER_ROLES.SARPANCH],
        role: USER_ROLES.SARPANCH,
      });
    });

    const { container } = renderSarpanchUi(
      <SarpanchLayout>
        <div>Inner Sarpanch Content</div>
      </SarpanchLayout>,
    );

    expect(container.querySelector('[data-portal="sarpanch"]')).not.toBeNull();
    expect(container.querySelector('aside')).not.toBeNull();
    expect(container.querySelector('header')).not.toBeNull();
    expect(container.querySelector('main')).not.toBeNull();
    expect(screen.getAllByText('डैशबोर्ड').length).toBeGreaterThan(0);
    expect(screen.getAllByText('अनुमोदन').length).toBeGreaterThan(0);
    expect(screen.getAllByText('बजट समीक्षा').length).toBeGreaterThan(0);
    expect(screen.getAllByText('रिपोर्ट').length).toBeGreaterThan(0);
  });

  it('renders SarpanchDashboardView KPI cards, budget chart, and upcoming meeting', async () => {
    vi.spyOn(sarpanchService, 'getDashboard').mockResolvedValueOnce({
      stats: {
        totalPopulation: 4250,
        openComplaints: 24,
        pendingApprovals: 8,
        activeWorks: 6,
        overdueComplaints: 4,
        totalBudgetLakhs: 42.3,
        spentBudgetLakhs: 27.5,
        remainingBudgetLakhs: 14.8,
        utilizationPercent: 65,
      },
      monthlyComplaints: [
        {
          monthKey: 'jul',
          label: { hi: 'जुलाई', en: 'Jul' },
          open: 18,
          inProgress: 8,
          resolved: 12,
          overdue: 2,
        },
        {
          monthKey: 'dec',
          label: { hi: 'दिस.', en: 'Dec' },
          open: 24,
          inProgress: 9,
          resolved: 18,
          overdue: 4,
        },
      ],
      pendingProposals: [],
      attentionComplaints: [],
      projects: [],
      upcomingMeeting: {
        id: 'gs-13',
        code: 'GS-13',
        title: { hi: 'सामान्य ग्राम सभा बैठक', en: 'General Gram Sabha' },
        dateLabel: { hi: '18 दिसंबर 2026', en: '18 Dec 2026' },
        timeLabel: { hi: 'सुबह 11:00 बजे', en: '11:00 AM' },
        venue: { hi: 'पंचायत भवन परिसर', en: 'Panchayat Bhavan' },
        status: 'UPCOMING',
        decisionsCount: 0,
        completedActionsCount: 0,
        pendingActionsCount: 0,
        ownersCount: 0,
        agendaItems: [],
        actionOwners: [],
        minutesRemarks: [],
      },
    });

    renderSarpanchUi(<SarpanchDashboardView />);

    await waitFor(() => {
      expect(screen.getByText('गाँव का अवलोकन')).toBeInTheDocument();
      expect(screen.getByText('65%')).toBeInTheDocument();
      expect(screen.getByText('4,250')).toBeInTheDocument();
      expect(screen.getByText('सामान्य ग्राम सभा बैठक')).toBeInTheDocument();
    });
  });

  it('requires reason before returning a proposal in SarpanchApprovalDetailView', async () => {
    const sampleProposal = {
      id: 'pr-026',
      code: 'PR-026',
      title: { hi: 'वार्ड 04 नाली मरम्मत कार्य', en: 'Ward 04 Drainage Repair' },
      submittedBy: { hi: 'पंचायत सचिव', en: 'Panchayat Sachiv' },
      submittedDateLabel: { hi: '14 दिस. 2026', en: '14 Dec 2026' },
      wardNumber: '04',
      amountLakhs: 4.5,
      amountFormatted: '₹4.50 लाख',
      durationDays: 45,
      category: 'DRAINAGE' as const,
      priority: 'HIGH' as const,
      status: 'PENDING' as const,
      summary: { hi: 'नाली निर्माण विवरण', en: 'Drainage summary' },
      assignedNote: { hi: 'समीक्षा हेतु', en: 'For review' },
      documents: [],
      history: [],
    };
    vi.spyOn(sarpanchService, 'getApprovalDetail').mockResolvedValue(sampleProposal);
    const decideSpy = vi
      .spyOn(sarpanchService, 'decideApproval')
      .mockResolvedValue({ ...sampleProposal, status: 'APPROVED' });

    renderSarpanchUi(<SarpanchApprovalDetailView id="pr-026" />);

    await waitFor(() => {
      expect(screen.getByText('वार्ड 04 नाली मरम्मत कार्य')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: 'सचिव को लौटाएँ' }));
    expect(
      await screen.findByText('वापस भेजने के लिए कम से कम 5 अक्षरों का कारण लिखना अनिवार्य है।'),
    ).toBeInTheDocument();
    expect(decideSpy).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'स्वीकृत करें' }));
    const confirmBtn = await screen.findByRole('button', { name: 'हाँ, स्वीकृत करें' });
    fireEvent.click(confirmBtn);
    await waitFor(() => {
      expect(decideSpy).toHaveBeenCalledWith('pr-026', { decision: 'APPROVED', remarks: '' });
    });
  });

  it('validates notice correction feedback and renders budget reconciliation values', async () => {
    vi.spyOn(sarpanchService, 'getBudget').mockResolvedValue({
      sanctionedLakhs: 42.3,
      spentLakhs: 27.5,
      remainingLakhs: 14.8,
      utilizationPercent: 65,
      heads: [],
      reconciliations: [],
    });
    vi.spyOn(sarpanchService, 'getReconciliation').mockResolvedValue({
      id: 'WB-04',
      code: 'WB-04',
      headName: { hi: 'जल निकासी व स्वच्छता', en: 'Drainage & Sanitation' },
      periodLabel: { hi: 'दिसंबर 2026', en: 'Dec 2026' },
      subtitle: { hi: 'बजट मिलान अंतर', en: 'Mismatch item' },
      recordedRupees: 420000,
      billedRupees: 448000,
      differenceRupees: 28000,
      status: 'MISMATCH',
      requests: [],
    });

    const reconView = renderSarpanchUi(<SarpanchBudgetReconciliationView initialId="WB-04" />);
    await waitFor(() => {
      expect(screen.getByText('₹28,000')).toBeInTheDocument();
    });
    reconView.unmount();

    vi.spyOn(sarpanchService, 'getNoticeDetail').mockResolvedValue({
      id: 'nt-024',
      code: 'NT-024',
      categoryLabel: { hi: 'जल आपूर्ति', en: 'Water' },
      title: { hi: 'पेयजल लाइन सफाई सूचना', en: 'Water cleaning notice' },
      wardLabel: { hi: 'वार्ड 04', en: 'Ward 04' },
      dateLabel: { hi: '16 दिस. 2026', en: '16 Dec 2026' },
      citizenPreviewBody: { hi: 'कल पानी बंद रहेगा।', en: 'Supply closed tomorrow.' },
      issueDateLabel: { hi: '16 दिस.', en: '16 Dec' },
      durationLabel: { hi: '1 दिन', en: '1 day' },
      affectedArea: { hi: 'वार्ड 04', en: 'Ward 04' },
      status: 'DRAFT',
      suggestions: [],
    });

    renderSarpanchUi(<SarpanchNoticeDetailView id="nt-024" />);
    await waitFor(() => {
      expect(screen.getAllByText('पेयजल लाइन सफाई सूचना').length).toBeGreaterThan(0);
    });
    fireEvent.click(screen.getByRole('button', { name: 'सुधार भेजें' }));
    expect(
      await screen.findByText('सुधार भेजने के लिए कम से कम 5 अक्षरों का सुझाव लिखें।'),
    ).toBeInTheDocument();
  });
});
