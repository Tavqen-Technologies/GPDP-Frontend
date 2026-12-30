import { API_ENDPOINTS } from '@/services/api/endpoints';
import { apiDelete, apiGet, apiPatch, apiPost, apiUpload } from '@/services/api/request';
import type { ApiResponse } from '@/services/api/types';
import type {
  SarpanchActivityItem,
  SarpanchApprovalProposal,
  SarpanchBudgetAllocation,
  SarpanchBudgetHead,
  SarpanchComplaintItem,
  SarpanchExpenditureRecord,
  SarpanchGramSabhaMeeting,
  SarpanchMonthlyComplaintPoint,
  SarpanchNoticeReviewItem,
  SarpanchNotificationItem,
  SarpanchProfileState,
  SarpanchProjectItem,
  SarpanchReconciliationItem,
  SarpanchReportTableRow,
  SarpanchStaffUpdateItem,
  SarpanchTenderRecord,
  SarpanchWardSummary,
} from '../types';

export interface SarpanchDashboardPayload {
  stats: {
    totalPopulation: number;
    openComplaints: number;
    pendingApprovals: number;
    activeWorks: number;
    overdueComplaints: number;
    totalBudgetLakhs: number;
    spentBudgetLakhs: number;
    remainingBudgetLakhs: number;
    utilizationPercent: number;
  };
  monthlyComplaints: SarpanchMonthlyComplaintPoint[];
  pendingProposals: SarpanchApprovalProposal[];
  attentionComplaints: SarpanchComplaintItem[];
  projects: SarpanchProjectItem[];
  upcomingMeeting: SarpanchGramSabhaMeeting | null;
  recentActivity?: SarpanchActivityItem[];
}

async function unwrap<T>(requestPromise: Promise<ApiResponse<T>>): Promise<T> {
  const response = await requestPromise;
  return response.data;
}

export const sarpanchService = {
  getDashboard: (ward = 'ALL', period = 'dec-2026') =>
    unwrap(
      apiGet<SarpanchDashboardPayload>(API_ENDPOINTS.SARPANCH.DASHBOARD, {
        params: { ward, period },
      }),
    ),

  getWards: (ward = '04') =>
    unwrap(
      apiGet<{
        wards: SarpanchWardSummary[];
        selectedWard: SarpanchWardSummary;
        issues: SarpanchComplaintItem[];
        updates: SarpanchStaffUpdateItem[];
        projects?: SarpanchProjectItem[];
      }>(API_ENDPOINTS.SARPANCH.WARDS, { params: { ward } }),
    ),

  requestWardUpdate: (
    wardNumber: string,
    payload: { complaintId: string; officer: string; message: string },
  ) =>
    unwrap(
      apiPost<SarpanchStaffUpdateItem>(
        API_ENDPOINTS.SARPANCH.WARD_UPDATE_REQUEST(wardNumber),
        payload,
      ),
    ),

  getApprovals: (params?: {
    status?: string;
    search?: string;
    category?: string;
    priority?: string;
    ward?: string;
  }) =>
    unwrap(
      apiGet<{
        items: SarpanchApprovalProposal[];
        counts: { PENDING: number; APPROVED: number; RETURNED: number };
      }>(API_ENDPOINTS.SARPANCH.APPROVALS, { params }),
    ),

  getApprovalDetail: (id: string) =>
    unwrap(apiGet<SarpanchApprovalProposal>(API_ENDPOINTS.SARPANCH.APPROVAL_DETAIL(id))),

  decideApproval: (id: string, payload: { decision: 'APPROVED' | 'RETURNED'; remarks?: string }) =>
    unwrap(
      apiPost<SarpanchApprovalProposal>(API_ENDPOINTS.SARPANCH.APPROVAL_DECISION(id), payload),
    ),

  getComplaints: (params?: {
    filter?: string;
    ward?: string;
    category?: string;
    priority?: string;
    search?: string;
  }) =>
    unwrap(
      apiGet<{
        summary: { open: number; highPriority: number; overdue: number; resolvedThisMonth: number };
        items: SarpanchComplaintItem[];
      }>(API_ENDPOINTS.SARPANCH.COMPLAINTS, { params }),
    ),

  getComplaintDetail: (id: string) =>
    unwrap(apiGet<SarpanchComplaintItem>(API_ENDPOINTS.SARPANCH.COMPLAINT_DETAIL(id))),

  sendComplaintFollowup: (id: string, payload: { dueDate: string; message: string }) =>
    unwrap(apiPost<SarpanchComplaintItem>(API_ENDPOINTS.SARPANCH.COMPLAINT_FOLLOWUP(id), payload)),

  getProjects: (params?: { filter?: string; ward?: string; search?: string }) =>
    unwrap(
      apiGet<{
        summary: { total: number; active: number; delayed: number; completed: number };
        items: SarpanchProjectItem[];
      }>(API_ENDPOINTS.SARPANCH.PROJECTS, { params }),
    ),

  getProjectDetail: (id: string) =>
    unwrap(apiGet<SarpanchProjectItem>(API_ENDPOINTS.SARPANCH.PROJECT_DETAIL(id))),

  submitProjectRemark: (id: string, payload: { text: string; kind: 'DELAY' | 'UPDATE_REQUEST' }) =>
    unwrap(apiPost<SarpanchProjectItem>(API_ENDPOINTS.SARPANCH.PROJECT_REMARK(id), payload)),

  getBudget: (fy = '2026-27', category = 'ALL') =>
    unwrap(
      apiGet<{
        sanctionedLakhs: number;
        spentLakhs: number;
        remainingLakhs: number;
        utilizationPercent: number;
        isOverspent: boolean;
        heads: SarpanchBudgetHead[];
        allocations: SarpanchBudgetAllocation[];
        tenders: SarpanchTenderRecord[];
        expenditures: SarpanchExpenditureRecord[];
        reconciliations: SarpanchReconciliationItem[];
      }>(API_ENDPOINTS.SARPANCH.BUDGET, { params: { fy, category } }),
    ),

  createBudgetAllocation: (payload: {
    financialYear: string;
    title: string;
    headId: string;
    projectId?: string;
    tenderRef?: string;
    fundingSource: string;
    proposedAmountLakhs: number;
    wardNumber: string;
    description?: string;
    supportingDocName?: string;
  }) =>
    unwrap(
      apiPost<SarpanchBudgetAllocation>(API_ENDPOINTS.SARPANCH.BUDGET_ALLOCATIONS, payload),
    ),

  decideBudgetAllocation: (
    id: string,
    payload: {
      decision: 'APPROVED' | 'REJECTED';
      sanctionedAmountLakhs?: number;
      approvalRefNo?: string;
    },
  ) =>
    unwrap(
      apiPost<SarpanchBudgetAllocation>(
        API_ENDPOINTS.SARPANCH.BUDGET_ALLOCATION_DECISION(id),
        payload,
      ),
    ),

  createTender: (payload: {
    financialYear: string;
    title: string;
    workCategory: string;
    projectId?: string;
    linkedBudgetId?: string;
    wardNumber: string;
    estimatedCostLakhs: number;
    contractorName?: string;
    startDate?: string;
    expectedCompletionDate?: string;
  }) => unwrap(apiPost<SarpanchTenderRecord>(API_ENDPOINTS.SARPANCH.BUDGET_TENDERS, payload)),

  createExpenditure: (payload: {
    financialYear: string;
    budgetId: string;
    projectId?: string;
    tenderId?: string;
    description: string;
    amountLakhs: number;
    billRefNo: string;
    transactionDate: string;
    supportingDocName?: string;
  }) =>
    unwrap(
      apiPost<SarpanchExpenditureRecord>(API_ENDPOINTS.SARPANCH.BUDGET_EXPENDITURES, payload),
    ),

  decideExpenditure: (id: string, payload: { decision: 'APPROVED' | 'REJECTED' }) =>
    unwrap(
      apiPost<SarpanchExpenditureRecord>(
        API_ENDPOINTS.SARPANCH.BUDGET_EXPENDITURE_DECISION(id),
        payload,
      ),
    ),

  getReconciliation: (id = 'WB-04') =>
    unwrap(
      apiGet<SarpanchReconciliationItem>(API_ENDPOINTS.SARPANCH.BUDGET_RECONCILIATION, {
        params: { id },
      }),
    ),

  requestReconciliation: (payload: {
    id: string;
    subject: string;
    reason: string;
    dueDate: string;
    action?: 'REQUEST' | 'COMPLETE';
  }) =>
    unwrap(
      apiPost<SarpanchReconciliationItem>(API_ENDPOINTS.SARPANCH.BUDGET_RECONCILIATION, payload),
    ),

  getGramSabhaMeetings: () =>
    unwrap(apiGet<{ meetings: SarpanchGramSabhaMeeting[] }>(API_ENDPOINTS.SARPANCH.GRAM_SABHA)),

  getGramSabhaDetail: (id: string) =>
    unwrap(apiGet<SarpanchGramSabhaMeeting>(API_ENDPOINTS.SARPANCH.GRAM_SABHA_DETAIL(id))),

  addAgendaTopic: (
    meetingId: string,
    payload: { title: string; wardNumber: string; description: string },
  ) =>
    unwrap(
      apiPost<SarpanchGramSabhaMeeting>(
        API_ENDPOINTS.SARPANCH.GRAM_SABHA_AGENDA(meetingId),
        payload,
      ),
    ),

  submitMinutesRemark: (meetingId: string, payload: { message: string; confirm?: boolean }) =>
    unwrap(
      apiPost<SarpanchGramSabhaMeeting>(
        API_ENDPOINTS.SARPANCH.GRAM_SABHA_MINUTES(meetingId),
        payload,
      ),
    ),

  getNotices: (params?: { status?: string; category?: string; search?: string }) =>
    unwrap(
      apiGet<{
        counts: { DRAFT: number; CORRECTION_PENDING: number; REVIEWED: number; PUBLISHED: number };
        items: SarpanchNoticeReviewItem[];
      }>(API_ENDPOINTS.SARPANCH.NOTICES, { params }),
    ),

  getNoticeDetail: (id: string) =>
    unwrap(apiGet<SarpanchNoticeReviewItem>(API_ENDPOINTS.SARPANCH.NOTICE_DETAIL(id))),

  submitNoticeReview: (
    id: string,
    payload: { action: 'CORRECTION' | 'COMPLETE'; suggestion?: string },
  ) => unwrap(apiPost<SarpanchNoticeReviewItem>(API_ENDPOINTS.SARPANCH.NOTICE_REVIEW(id), payload)),

  getReports: (params?: { ward?: string; module?: string; period?: string }) =>
    unwrap(
      apiGet<{
        summary: {
          previouslyOpen: number;
          newComplaints: number;
          resolved: number;
          currentlyOpen: number;
        };
        monthlyComplaints: SarpanchMonthlyComplaintPoint[];
        wardBreakdown: SarpanchWardSummary[];
        tableRows?: SarpanchReportTableRow[];
      }>(API_ENDPOINTS.SARPANCH.REPORTS, { params }),
    ),

  getNotifications: (tab = 'ALL', category = 'ALL') =>
    unwrap(
      apiGet<{ items: SarpanchNotificationItem[]; unreadCount: number }>(
        API_ENDPOINTS.SARPANCH.NOTIFICATIONS,
        { params: { tab, category } },
      ),
    ),

  markNotificationRead: (id: string) =>
    unwrap(apiPatch<{ success: boolean }>(API_ENDPOINTS.SARPANCH.NOTIFICATION_READ(id), {})),

  markAllNotificationsRead: () =>
    unwrap(apiPost<{ success: boolean }>(API_ENDPOINTS.SARPANCH.NOTIFICATIONS_READ_ALL, {})),

  getProfile: () => unwrap(apiGet<SarpanchProfileState>(API_ENDPOINTS.SARPANCH.PROFILE)),

  updateProfilePreferences: (
    payload: Partial<SarpanchProfileState['notifications']> & {
      fullName?: string;
      officialEmail?: string;
      officeHours?: string;
    },
  ) => unwrap(apiPatch<SarpanchProfileState>(API_ENDPOINTS.SARPANCH.PROFILE, payload)),

  uploadProfilePhoto: (file: File) => {
    const formData = new FormData();
    formData.append('photo', file);
    return unwrap(apiUpload<SarpanchProfileState>(API_ENDPOINTS.SARPANCH.PROFILE_PHOTO, formData));
  },

  removeProfilePhoto: () =>
    unwrap(apiDelete<SarpanchProfileState>(API_ENDPOINTS.SARPANCH.PROFILE_PHOTO)),
};
