import type { AppLocale, LocalizedText } from './common.types';
import type { UserRole } from './role.types';

export type ComplaintStatus =
  | 'SUBMITTED'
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
  'FARMER' | 'STUDENT' | 'WOMEN' | 'SENIOR_CITIZEN' | 'HOUSING' | 'PENSION' | 'EMPLOYMENT';

export type ProjectStatus = 'PLANNED' | 'APPROVED' | 'ONGOING' | 'COMPLETED' | 'DELAYED';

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
}

export interface PanchayatMember {
  id: string;
  fullName: string;
  role: UserRole;
  designation: LocalizedText;
  wardNumber?: string;
  committee?: LocalizedText;
  officeHours?: string;
  publicDeskContact: string;
  responsibilities: LocalizedText[];
  avatarInitials: string;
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
  isPinned: boolean;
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
  benefitSummary: LocalizedText;
  benefits: LocalizedText[];
  eligibility: LocalizedText;
  eligibilityConditions: LocalizedText[];
  requiredDocuments: LocalizedText[];
  applicationProcess: LocalizedText[];
  deadline?: string;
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

export interface GramSabhaMeeting {
  id: string;
  title: LocalizedText;
  agenda: LocalizedText;
  agendaItems: LocalizedText[];
  scheduledAt: string;
  venue: LocalizedText;
  status: 'UPCOMING' | 'ONGOING' | 'COMPLETED';
  documents: Array<{ id: string; title: LocalizedText; url: string }>;
  suggestions: MeetingSuggestion[];
  decisions?: MeetingDecision[];
  minutesSummary?: LocalizedText;
  minutesUrl?: string;
}

export interface DevelopmentProjectMilestone {
  id: string;
  title: LocalizedText;
  status: 'COMPLETED' | 'IN_PROGRESS' | 'UPCOMING';
  date: string;
}

export interface DevelopmentProject {
  id: string;
  title: LocalizedText;
  category: 'ROAD' | 'WATER' | 'SOLAR' | 'EDUCATION' | 'SANITATION';
  location: LocalizedText;
  wardNumber: string;
  department: LocalizedText;
  budgetInr: number;
  spentInr: number;
  progressPercent: number;
  status: ProjectStatus;
  startDate: string;
  expectedCompletionDate: string;
  updatedAt: string;
  milestones: DevelopmentProjectMilestone[];
  beforeImageUrl?: string;
  afterImageUrl?: string;
  documents?: Array<{ id: string; title: LocalizedText; url: string }>;
}

export interface LocalService {
  id: string;
  businessName: string;
  ownerName: string;
  ownerUserId: string;
  category: LocalServiceCategory;
  wardNumber: string;
  area: LocalizedText;
  businessHours: string;
  isAvailable: boolean;
  publicAddress: LocalizedText;
  publicContact: string;
  maskedPhone: string;
  description: LocalizedText;
  verificationStatus: 'VERIFIED' | 'PENDING_VERIFICATION' | 'REJECTED';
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
