import type { AppLocale, LocalizedText } from './common.types';
import type { UserRole } from './role.types';

export type ComplaintStatus =
  | 'SUBMITTED'
  | 'UNDER_REVIEW'
  | 'PENDING'
  | 'ASSIGNED'
  | 'IN_PROGRESS'
  | 'RESOLVED'
  | 'CLOSED'
  | 'REOPENED'
  | 'REJECTED';

export type ComplaintCategory =
  | 'WATER'
  | 'ROADS'
  | 'DRAINAGE'
  | 'STREET_LIGHT'
  | 'SANITATION'
  | 'ELECTRICITY'
  | 'RATION'
  | 'CONSTRUCTION_OTHER';

export type NoticeCategory =
  | 'GENERAL'
  | 'AGRICULTURE'
  | 'EDUCATION'
  | 'WATER_SUPPLY'
  | 'ANNOUNCEMENT'
  | 'GRAM_SABHA'
  | 'SCHEME';

export type SchemeCategory =
  | 'AGRICULTURE'
  | 'EDUCATION'
  | 'EMPLOYMENT'
  | 'HOUSING'
  | 'HEALTHCARE'
  | 'WOMEN_AND_CHILD'
  | 'PENSION'
  | 'RURAL_DEVELOPMENT'
  | 'DIGITAL_SERVICES'
  | 'MGNREGA'
  | 'FARMER'
  | 'STUDENT'
  | 'WOMEN'
  | 'SENIOR_CITIZEN';

export type ProjectStatus =
  | 'PLANNED'
  | 'APPROVED'
  | 'IN_PROGRESS'
  | 'ON_HOLD'
  | 'COMPLETED'
  | 'ARCHIVED'
  | 'ONGOING'
  | 'DELAYED';

export type LocalServiceCategory =
  | 'ELECTRICIAN'
  | 'PLUMBER'
  | 'MECHANIC'
  | 'CARPENTER'
  | 'PAINTER'
  | 'MASON'
  | 'GROCERY'
  | 'MEDICAL'
  | 'AGRI_SERVICES'
  | 'TRACTOR'
  | 'REPAIR'
  | 'OTHER';

export type NotificationCategory =
  'IMPORTANT' | 'NOTICE' | 'SCHEME' | 'COMPLAINT' | 'MEETING' | 'PROJECT' | 'GENERAL';
export interface Village {
  id: string;
  code: string;
  lgdCode: string;
  name: LocalizedText;
  block: LocalizedText;
  district: LocalizedText;
  state: LocalizedText;
  totalWards: number;
  population: number;
  families: number;
  literacyRatePercent: number;
  schoolsCount: number;
  anganwadiCount: number;
  publicFacilities: LocalizedText[];
  officeHours: string;
  officeAddress: LocalizedText;
  helplineNumber: string;
}

export interface Ward {
  id: string;
  wardNumber: string;
  name: LocalizedText;
  households: number;
  population: number;
  panchName: string;
  panchPhotoUrl?: string | null;
}

export interface PanchayatMember {
  id: string;
  userId?: string;
  panchayatId?: string;
  fullName: string;
  role: UserRole;
  designation: LocalizedText;
  wardNumber?: string;
  committee?: LocalizedText;
  officeHours?: string;
  publicDeskContact: string;
  responsibilities: LocalizedText[];
  avatarInitials: string;
  profileImageUrl?: string | null;
  bio: LocalizedText;
}

export interface ComplaintReply {
  id: string;
  complaintId: string;
  authorId: string;
  authorName: string;
  authorRole: UserRole;
  message: string;
  createdAt: string;
}

export interface ComplaintTimelineEntry {
  status: ComplaintStatus;
  timestamp: string;
  note?: LocalizedText;
}
export interface Complaint {
  id: string;
  ticketNumber: string;
  citizenId: string;
  citizenName: string;
  title: string;
  description: string;
  category: ComplaintCategory;
  wardNumber: string;
  locality?: string;
  landmark?: string;
  gpsCoordinates?: { lat: number; lng: number };
  images?: string[];
  isConfidential?: boolean;
  behalfOf?: { name: string; maskedMobile: string };
  assignedDepartment?: LocalizedText;
  status: ComplaintStatus;
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  createdAt: string;
  updatedAt: string;
  replies: ComplaintReply[];
  statusTimeline: ComplaintTimelineEntry[];
  resolvedAt?: string;
  reopenDeadlineAt?: string;
  autoCloseAt?: string;
  canReopen?: boolean;
  feedbackRating?: number;
  feedbackComment?: string;
  mediaIds?: string[];
  clientDraftId?: string;
  wardId?: string;
  categoryId?: string;
  reopenReason?: string;
  resolutionNote?: string;
  resolutionEvidenceUrl?: string;
}

export interface Notice {
  id: string;
  title: LocalizedText;
  summary: LocalizedText;
  body: LocalizedText;
  category: NoticeCategory;
  publishedAt: string;
  expiresAt?: string;
  wardNumber?: string;
  villageName?: string;
  status?: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
  isPinned: boolean;
  isCritical?: boolean;
  issuedBy: LocalizedText;
  attachmentType: 'PDF' | 'IMAGE' | 'NONE';
  attachmentUrl?: string;
  attachmentName?: string;
  isSavedByCitizen?: boolean;
}

export interface Scheme {
  id: string;
  title: LocalizedText;
  summary: LocalizedText;
  department: LocalizedText;
  category: SchemeCategory;
  schemeLevel?: 'CENTRAL' | 'STATE';
  benefitSummary: LocalizedText;
  benefits: LocalizedText[];
  eligibility: LocalizedText;
  eligibilityConditions: LocalizedText[];
  requiredDocuments: LocalizedText[];
  applicationProcess: LocalizedText[];
  deadline?: string;
  lastVerifiedAt?: string;
  officialUrl: string;
  sourceLabel: LocalizedText;
  isDemoEntry: boolean;
  status: 'ACTIVE' | 'UPCOMING';
}

export interface MeetingSuggestion {
  id: string;
  referenceId: string;
  meetingId: string;
  authorId: string;
  authorName: string;
  topic: string;
  wardNumber: string;
  suggestion: string;
  createdAt: string;
}

export interface MeetingDecision {
  id: string;
  summary: LocalizedText;
  owner: LocalizedText;
  status: 'PLANNED' | 'IN_PROGRESS' | 'COMPLETED';
}

export interface MeetingResolution {
  id: string;
  title: LocalizedText;
  summary: LocalizedText;
  votesFor?: number;
  votesAgainst?: number;
  abstained?: number;
  status: 'PASSED' | 'DEFERRED';
}

export interface GramSabhaMeeting {
  id: string;
  title: LocalizedText;
  meetingType?: LocalizedText;
  description?: LocalizedText;
  agenda: LocalizedText;
  agendaItems: LocalizedText[];
  scheduledAt: string;
  venue: LocalizedText;
  status: 'UPCOMING' | 'ONGOING' | 'COMPLETED';
  isPublished?: boolean;
  isMinutesPublished?: boolean;
  quorumMet?: boolean | null;
  attendanceCount?: number | null;
  documents: Array<{ id: string; title: LocalizedText; url: string }>;
  photos?: Array<{ id: string; url: string; caption: LocalizedText }>;
  suggestions: MeetingSuggestion[];
  decisions?: MeetingDecision[];
  resolutions?: MeetingResolution[];
  minutesSummary?: LocalizedText;
  minutesUrl?: string;
}

export interface DevelopmentProjectMilestone {
  id: string;
  title: LocalizedText;
  status: 'COMPLETED' | 'IN_PROGRESS' | 'UPCOMING';
  date: string;
}

export interface DevelopmentProjectMedia {
  id: string;
  phase: 'BEFORE' | 'DURING' | 'AFTER';
  url: string;
  caption: LocalizedText;
  isPublished: boolean;
}

export interface DevelopmentProjectUpdate {
  id: string;
  date: string;
  summary: LocalizedText;
}

export interface DevelopmentProject {
  id: string;
  workCode?: string;
  title: LocalizedText;
  description?: LocalizedText;
  category: 'ROAD' | 'WATER' | 'SOLAR' | 'EDUCATION' | 'SANITATION';
  location: LocalizedText;
  villageName?: LocalizedText;
  wardNumber: string;
  financialYear?: string;
  department: LocalizedText;
  estimatedBudgetInr?: number;
  budgetInr: number;
  spentInr: number;
  progressPercent: number;
  status: ProjectStatus;
  startDate: string;
  expectedCompletionDate: string;
  actualCompletionDate?: string;
  updatedAt: string;
  milestones: DevelopmentProjectMilestone[];
  updates?: DevelopmentProjectUpdate[];
  media?: DevelopmentProjectMedia[];
  coordinates?: { lat: number; lng: number };
  beforeImageUrl?: string;
  afterImageUrl?: string;
  isPublished?: boolean;
  documents?: Array<{ id: string; title: LocalizedText; url: string }>;
}

export interface LocalService {
  id: string;
  businessName: string;
  ownerName: string;
  ownerUserId: string;
  category: LocalServiceCategory;
  villageName?: string;
  wardNumber: string;
  area: LocalizedText;
  businessHours: string;
  isAvailable: boolean;
  isActive?: boolean;
  publicAddress: LocalizedText;
  publicContact: string;
  maskedPhone: string;
  description: LocalizedText;
  photos?: string[];
  verificationStatus: 'VERIFIED' | 'APPROVED' | 'PENDING_VERIFICATION' | 'REJECTED';
}

export type FinancialEntryType = 'RECEIPT' | 'ALLOCATION' | 'EXPENDITURE' | 'REVERSAL';

export interface FinancialEntry {
  id: string;
  financialYear: string;
  entryNumber: string;
  entryDate: string;
  type: FinancialEntryType;
  source: LocalizedText;
  purpose: LocalizedText;
  category: LocalizedText;
  amountDecimal: string;
  isReversal?: boolean;
  reversesEntryNumber?: string;
  projectId?: string;
  projectCode?: string;
  projectName?: LocalizedText;
  publicDocumentUrl?: string;
  publicDocumentTitle?: LocalizedText;
}

export interface FinancialDocument {
  id: string;
  financialYear: string;
  title: LocalizedText;
  category: LocalizedText;
  publishedAt: string;
  url: string;
  fileSizeLabel: string;
}

export interface FinancialSummary {
  financialYear: string;
  totalReceivedDecimal: string;
  totalAllocatedDecimal: string;
  totalExpenditureDecimal: string;
  unallocatedFundsDecimal: string;
  availableBalanceDecimal: string;
  utilizationPercent: number;
  isSystemRecordedOnly: true;
  receivedVsSpentSeries: Array<{
    quarterLabel: LocalizedText;
    receivedDecimal: string;
    spentDecimal: string;
  }>;
  categoryBreakdown: Array<{
    category: LocalizedText;
    allocatedDecimal: string;
    spentDecimal: string;
    percent: number;
  }>;
  projectExpenditureBreakdown: Array<{
    projectId: string;
    workCode: string;
    projectName: LocalizedText;
    allocatedDecimal: string;
    spentDecimal: string;
    utilizationPercent: number;
  }>;
}

export type CitizenFeedbackKind = 'FEEDBACK' | 'SUGGESTION' | 'CONTACT';

export interface CitizenFeedbackReply {
  id: string;
  authorName: string;
  authorRole: UserRole;
  message: string;
  isInternal?: boolean;
  createdAt: string;
}

export interface CitizenFeedbackItem {
  id: string;
  clientFeedbackId: string;
  trackingCode: string;
  citizenId: string;
  citizenName: string;
  wardNumber: string;
  kind: CitizenFeedbackKind;
  categoryId: string;
  subject: string;
  message: string;
  hideIdentity: boolean;
  mediaIds: string[];
  attachments?: Array<{ mediaId: string; url: string; fileName: string }>;
  status: 'SUBMITTED' | 'REVIEWED' | 'RESPONDED';
  createdAt: string;
  updatedAt: string;
  responses: CitizenFeedbackReply[];
}

export type PublicDocumentCategory =
  | 'APPLICATION_FORM'
  | 'GOVERNMENT_ORDER'
  | 'PANCHAYAT_REPORT'
  | 'CIRCULAR'
  | 'PUBLIC_DOCUMENT'
  | 'OTHER';

export interface PublicDocumentItem {
  id: string;
  documentNumber?: string;
  title: LocalizedText;
  description?: LocalizedText;
  category: PublicDocumentCategory;
  publishedAt: string;
  fileUrl: string;
  fileType: 'PDF' | 'IMAGE';
  fileSizeLabel: string;
}

export type PublicFacilityCategory =
  | 'PANCHAYAT_OFFICE'
  | 'GOVERNMENT_SCHOOL'
  | 'HEALTHCARE_CENTER'
  | 'ANGANWADI'
  | 'POLICE_STATION'
  | 'DRINKING_WATER'
  | 'ELECTRICITY'
  | 'AGRICULTURE_CENTER'
  | 'EMERGENCY_CONTACTS'
  | 'PUBLIC_INTERNET';

export interface PublicFacilityItem {
  id: string;
  category: PublicFacilityCategory;
  name: LocalizedText;
  address: LocalizedText;
  wardNumber?: string;
  phone?: string;
  hours?: string;
  coordinates?: { lat: number; lng: number };
}

export interface NotificationPreferences {
  complaints: boolean;
  notices: boolean;
  gramSabha: boolean;
  projects: boolean;
  feedback: boolean;
  smsAlerts: boolean;
  emailAlerts: boolean;
}

export interface Notification {
  id: string;
  userId: string;
  title: LocalizedText;
  message: LocalizedText;
  category: NotificationCategory;
  isRead: boolean;
  createdAt: string;
  targetRoute?: string;
}

export interface UserPreference {
  locale: AppLocale;
  fontSize: 'sm' | 'md' | 'lg' | 'xl';
  highContrast: boolean;
  reducedMotion: boolean;
}
