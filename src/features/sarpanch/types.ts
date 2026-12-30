import type { AccountStatus } from '@/types';

export interface BilingualText {
  hi: string;
  en: string;
}

export type SarpanchApprovalStatus = 'PENDING' | 'APPROVED' | 'RETURNED';
export type SarpanchComplaintState = 'OVERDUE' | 'PENDING_ACTION' | 'IN_PROGRESS' | 'RESOLVED';
export type SarpanchNoticeReviewStatus = 'DRAFT' | 'CORRECTION_PENDING' | 'REVIEWED' | 'PUBLISHED';

export interface SarpanchMonthlyComplaintPoint {
  monthKey: string;
  label: BilingualText;
  open: number;
  inProgress: number;
  resolved: number;
  overdue: number;
}

export interface SarpanchProposalDoc {
  id: string;
  title: BilingualText;
  fileType: 'PDF' | 'IMAGE';
  sizeLabel: string;
  url: string;
}

export interface SarpanchProposalHistoryItem {
  id: string;
  title: BilingualText;
  timestampLabel: BilingualText;
  statusLabel: BilingualText;
  tone: 'approved' | 'returned' | 'pending' | 'info';
}

export interface SarpanchApprovalProposal {
  id: string;
  code: string;
  title: BilingualText;
  submittedBy: BilingualText;
  submittedDateLabel: BilingualText;
  wardNumber: string;
  amountLakhs: number;
  amountFormatted: string;
  durationDays: number;
  category: 'DRAINAGE' | 'INFRASTRUCTURE' | 'LIGHTING' | 'SANITATION' | 'EQUIPMENT';
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
  status: SarpanchApprovalStatus;
  summary: BilingualText;
  assignedNote: BilingualText;
  documents: SarpanchProposalDoc[];
  history: SarpanchProposalHistoryItem[];
  lastRemarks?: string;
}

export interface SarpanchWardSummary {
  wardNumber: string;
  population: number;
  representativeName: BilingualText;
  openComplaints: number;
  overdueComplaints: number;
  activeWorks: number;
}

export interface SarpanchStaffUpdateItem {
  id: string;
  wardNumber: string;
  title: BilingualText;
  subtitle: BilingualText;
  statusLabel: BilingualText;
  tone: 'approved' | 'pending' | 'info';
}

export interface SarpanchComplaintTimelineStep {
  id: string;
  title: BilingualText;
  subtitle: BilingualText;
  statusLabel: BilingualText;
  tone: 'info' | 'inProgress' | 'pending' | 'completed';
}

export interface SarpanchComplaintItem {
  id: string;
  ticketNumber: string;
  title: BilingualText;
  wardNumber: string;
  category: BilingualText;
  daysOpen: number;
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
  state: SarpanchComplaintState;
  isConfidential: boolean;
  slaDeadlineNote: BilingualText;
  description: BilingualText;
  attachments: SarpanchProposalDoc[];
  timeline: SarpanchComplaintTimelineStep[];
}

export interface SarpanchProjectMilestone {
  id: string;
  title: BilingualText;
  dateLabel: BilingualText;
  status: 'COMPLETED' | 'DELAYED' | 'PENDING';
}

export interface SarpanchProjectItem {
  id: string;
  code: string;
  title: BilingualText;
  wardNumber: string;
  category: BilingualText;
  sanctionedLakhs: number;
  spentLakhs: number;
  plannedPercent: number;
  actualPercent: number;
  delayDays: number;
  status: 'ACTIVE' | 'DELAYED' | 'COMPLETED';
  nextReviewLabel: BilingualText;
  milestones: SarpanchProjectMilestone[];
  evidence: SarpanchProposalDoc[];
  remarks: Array<{ id: string; text: string; createdAt: string; kind: 'DELAY' | 'UPDATE_REQUEST' }>;
}

export interface SarpanchBudgetHead {
  id: string;
  name: BilingualText;
  allocatedLakhs: number;
  spentLakhs: number;
  remainingLakhs?: number;
  percent: number;
}

export interface SarpanchBudgetAllocation {
  id: string;
  code: string;
  panchayatId: string;
  financialYear: string;
  title: string;
  headId: string;
  headName: BilingualText;
  projectId?: string;
  tenderRef?: string;
  fundingSource: string;
  proposedAmountLakhs: number;
  sanctionedAmountLakhs: number;
  wardNumber: string;
  sanctionDate?: string;
  approvalRefNo?: string;
  description: string;
  supportingDocName?: string;
  status: 'PROPOSED' | 'APPROVED' | 'REJECTED';
  createdBy: string;
  createdByName: string;
  approvedBy?: string;
  approvedByName?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SarpanchTenderRecord {
  id: string;
  tenderCode: string;
  panchayatId: string;
  financialYear: string;
  title: string;
  workCategory: string;
  projectId?: string;
  linkedBudgetId?: string;
  wardNumber: string;
  estimatedCostLakhs: number;
  approvedContractAmountLakhs: number;
  contractorName?: string;
  startDate?: string;
  expectedCompletionDate?: string;
  status: 'DRAFT' | 'OPEN' | 'AWARDED' | 'COMPLETED';
  approvalStatus: 'PENDING' | 'APPROVED' | 'REJECTED';
  createdBy: string;
  createdAt: string;
}

export interface SarpanchExpenditureRecord {
  id: string;
  code: string;
  panchayatId: string;
  financialYear: string;
  budgetId: string;
  headId: string;
  projectId?: string;
  tenderId?: string;
  description: string;
  amountLakhs: number;
  billRefNo: string;
  transactionDate: string;
  supportingDocName?: string;
  approvalStatus: 'PENDING' | 'APPROVED' | 'REJECTED';
  paymentStatus: 'UNPAID' | 'PAID';
  createdBy: string;
  createdByName: string;
  approvedBy?: string;
  createdAt: string;
}

export interface SarpanchReconciliationItem {
  id: string;
  code: string;
  headName: BilingualText;
  periodLabel: BilingualText;
  subtitle: BilingualText;
  recordedRupees: number;
  billedRupees: number;
  differenceRupees: number;
  status: 'MISMATCH' | 'REQUESTED' | 'MATCHED';
  requests: Array<{
    id: string;
    subject: string;
    reason: string;
    dueDate: string;
    createdAt: string;
  }>;
}

export interface SarpanchGramSabhaAgendaItem {
  id: string;
  order: string;
  title: BilingualText;
  subtitle: BilingualText;
  wardNumber: string;
  durationMinutes: number;
}

export interface SarpanchGramSabhaActionOwner {
  id: string;
  title: BilingualText;
  owner: BilingualText;
  dueLabel: BilingualText;
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED';
}

export interface SarpanchGramSabhaMeeting {
  id: string;
  code: string;
  title: BilingualText;
  dateLabel: BilingualText;
  timeLabel: BilingualText;
  venue: BilingualText;
  status: 'UPCOMING' | 'PAST';
  decisionsCount: number;
  completedActionsCount: number;
  pendingActionsCount: number;
  ownersCount: number;
  agendaItems: SarpanchGramSabhaAgendaItem[];
  actionOwners: SarpanchGramSabhaActionOwner[];
  minutesRemarks: Array<{ id: string; message: string; confirmed: boolean; createdAt: string }>;
}

export interface SarpanchNoticeReviewItem {
  id: string;
  code: string;
  categoryLabel: BilingualText;
  title: BilingualText;
  wardLabel: BilingualText;
  dateLabel: BilingualText;
  citizenPreviewBody: BilingualText;
  issueDateLabel: BilingualText;
  durationLabel: BilingualText;
  affectedArea: BilingualText;
  status: SarpanchNoticeReviewStatus;
  suggestions: Array<{
    id: string;
    text: string;
    action: 'CORRECTION' | 'COMPLETE';
    createdAt: string;
  }>;
}

export interface SarpanchNotificationItem {
  id: string;
  group: 'TODAY' | 'YESTERDAY';
  category: 'BUDGET' | 'APPROVALS' | 'COMPLAINTS' | 'GRAM_SABHA' | 'WORKS' | 'NOTICES';
  title: BilingualText;
  subtitle: BilingualText;
  actionLabel: BilingualText;
  href: string;
  tone: 'red' | 'amber' | 'indigo' | 'blue' | 'purple';
  isRead: boolean;
}

export interface SarpanchActivityItem {
  id: string;
  title: BilingualText;
  subtitle: BilingualText;
  href: string;
  tone: 'approved' | 'returned' | 'pending' | 'info';
}

export interface SarpanchReportTableRow {
  id: string;
  code: string;
  label: BilingualText;
  metricPrimary: string;
  metricSecondary: string;
  statusLabel: BilingualText;
  tone: 'approved' | 'returned' | 'pending' | 'info' | 'completed' | 'rejected';
}

export interface SarpanchProfileState {
  userId?: string;
  loginId?: string;
  fullName: string;
  designation: BilingualText;
  panchayatId?: string;
  villageName: BilingualText;
  districtState: BilingualText;
  stateCode: string;
  maskedMobile: string;
  email?: string | null;
  officialEmail?: string | null;
  officeHours?: string;
  officerCode: string;
  invitationCode: string;
  status?: AccountStatus;
  createdAt?: string;
  lastUpdatedAt?: string;
  profileImageUrl?: string | null;
  notifications: {
    pendingApprovals: boolean;
    complaintsSla: boolean;
    gramSabhaReminder: boolean;
    weeklySummary: boolean;
  };
}
