import type { LocalizedText, UserRole } from '@/types';

export type WorkProjectStatus =
  | 'PLANNED'
  | 'APPROVED'
  | 'IN_PROGRESS'
  | 'ON_HOLD'
  | 'COMPLETED'
  | 'ARCHIVED';

export type WorkMediaStage = 'BEFORE' | 'DURING' | 'AFTER' | 'DOCUMENT';

export interface WorksiteMediaItem {
  id: string;
  fileId: string;
  stage: WorkMediaStage;
  caption: LocalizedText;
  url: string;
  uploadedBy: string;
  uploadedByName: string;
  uploadedAt: string;
  isPublished: boolean;
}

export interface WorksiteProject {
  id: string;
  workCode: string;
  panchayatId: string;
  title: LocalizedText;
  worksiteName: LocalizedText;
  villageName: LocalizedText;
  wardNumber: string;
  category: LocalizedText;
  status: WorkProjectStatus;
  progressPct: number;
  isPublished: boolean;
  assignedMateId: string;
  assignedMateName: string;
  assignedGrsId: string;
  startDate: string;
  targetDate: string;
  actualEndDate?: string;
  updatedAt: string;
  media: WorksiteMediaItem[];
}

export type LabourCategory =
  | 'UNSKILLED'
  | 'SEMI_SKILLED'
  | 'SKILLED'
  | 'MASON'
  | 'HELPER';

export type LabourStatus = 'ACTIVE' | 'INACTIVE';

export interface LabourRecord {
  id: string;
  labourCode: string;
  panchayatId: string;
  fullName: string;
  mobile: string;
  maskedMobile: string;
  villageName: string;
  wardNumber: string;
  address: string;
  jobCardNumber: string;
  category: LabourCategory;
  projectId: string;
  projectTitle: LocalizedText;
  worksiteName: LocalizedText;
  joiningDate: string;
  status: LabourStatus;
  createdBy: string;
  createdByName: string;
  createdAt: string;
  updatedAt: string;
}

export type AttendanceMark = 'PRESENT' | 'ABSENT' | 'HALF_DAY';
export type AttendanceSheetStatus = 'DRAFT' | 'SUBMITTED' | 'VERIFIED' | 'REJECTED';

export interface AttendanceRowEntry {
  labourId: string;
  labourCode: string;
  labourName: string;
  category: LabourCategory;
  status: AttendanceMark;
  remarks: string;
}

export interface AttendanceCorrectionLog {
  id: string;
  action: 'CREATED_DRAFT' | 'SUBMITTED' | 'VERIFIED' | 'REJECTED' | 'RESUBMITTED';
  actorId: string;
  actorName: string;
  actorRole: UserRole;
  reason?: string;
  timestamp: string;
  summary: string;
}

export interface AttendanceSheet {
  id: string;
  sheetCode: string;
  panchayatId: string;
  projectId: string;
  projectTitle: LocalizedText;
  workCode: string;
  worksiteName: LocalizedText;
  villageName: string;
  wardNumber: string;
  attendanceDate: string; // YYYY-MM-DD (Asia/Kolkata)
  mateId: string;
  mateName: string;
  status: AttendanceSheetStatus;
  rows: AttendanceRowEntry[];
  totalCount: number;
  presentCount: number;
  absentCount: number;
  halfDayCount: number;
  submittedAt: string | null;
  verifiedBy: string | null;
  verifiedByName: string | null;
  verifiedAt: string | null;
  rejectedReason: string | null;
  idempotencyKey?: string;
  correctionHistory: AttendanceCorrectionLog[];
  updatedAt: string;
}

export type LabourDocumentCategory =
  | 'JOB_CARD'
  | 'LABOUR_PHOTO'
  | 'WORK_AUTHORIZATION'
  | 'SUPPORTING_DOC'
  | 'OTHER';

export type LabourDocumentStatus = 'PENDING_VERIFICATION' | 'VERIFIED' | 'REJECTED';

export interface LabourDocumentHistoryItem {
  id: string;
  action: 'UPLOADED' | 'VERIFIED' | 'REJECTED' | 'REPLACED';
  actorName: string;
  actorRole: UserRole;
  note?: string;
  timestamp: string;
}

export interface LabourDocumentRecord {
  id: string;
  documentCode: string;
  panchayatId: string;
  labourId: string;
  labourCode: string;
  labourName: string;
  projectId: string;
  projectTitle: LocalizedText;
  category: LabourDocumentCategory;
  fileId: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  previewUrl: string;
  status: LabourDocumentStatus;
  uploadedBy: string;
  uploadedByName: string;
  uploadedAt: string;
  reviewedBy: string | null;
  reviewedByName: string | null;
  reviewedAt: string | null;
  rejectionReason: string | null;
  version: number;
  history: LabourDocumentHistoryItem[];
}

export interface DailyWorkReport {
  id: string;
  reportCode: string;
  panchayatId: string;
  projectId: string;
  projectTitle: LocalizedText;
  workCode: string;
  worksiteName: LocalizedText;
  wardNumber: string;
  reportDate: string;
  attendanceSheetId: string | null;
  presentCount: number;
  absentCount: number;
  halfDayCount: number;
  workCompletedSummary: string;
  previousProgressPct: number;
  updatedProgressPct: number;
  materialsUsed: string;
  worksiteIssues: string;
  remarks: string;
  photoFileIds: string[];
  photoUrls: string[];
  submittedBy: string;
  submittedByName: string;
  createdAt: string;
}

export interface WorkforceDashboardStats {
  todayDateIst: string;
  totalAssignedProjects: number;
  activeProjects: number;
  completedProjects: number;
  totalRegisteredLabours: number;
  todayPresentCount: number;
  todayAbsentCount: number;
  todayHalfDayCount: number;
  pendingAttendanceCount: number;
  submittedAttendanceCount: number;
  verifiedAttendanceCount: number;
  rejectedAttendanceCount: number;
  pendingDocumentsCount: number;
  verifiedDocumentsCount: number;
  pendingWorkReportsCount: number;
  totalWorkReportsCount: number;
  totalMatesCount: number;
}

export interface WorkforceDashboardResponse {
  stats: WorkforceDashboardStats;
  projects: WorksiteProject[];
  recentAttendance: AttendanceSheet[];
  recentLabours: LabourRecord[];
  recentWorkReports: DailyWorkReport[];
  pendingDocuments: LabourDocumentRecord[];
  permissions: {
    canManageLabours: boolean;
    canMarkAttendance: boolean;
    canVerifyAttendance: boolean;
    canUploadDocuments: boolean;
    canVerifyDocuments: boolean;
    canSubmitWorkReport: boolean;
  };
}
