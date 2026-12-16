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

export type ProjectStatus = 'PLANNED' | 'APPROVED' | 'ONGOING' | 'COMPLETED' | 'DELAYED';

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

export interface Complaint {
  id: string;
  ticketNumber: string;
  citizenId: string;
  citizenName: string;
  title: string;
  description: string;
  category: 'WATER' | 'SANITATION' | 'ROADS' | 'ELECTRICITY' | 'GENERAL';
  wardNumber: string;
  status: ComplaintStatus;
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  createdAt: string;
  updatedAt: string;
  replies: ComplaintReply[];
}

export interface Notice {
  id: string;
  title: LocalizedText;
  summary: LocalizedText;
  category: 'GENERAL' | 'GRAM_SABHA' | 'SCHEME' | 'EMERGENCY';
  publishedAt: string;
  isPinned: boolean;
  issuedBy: LocalizedText;
}

export interface Scheme {
  id: string;
  title: LocalizedText;
  summary: LocalizedText;
  department: LocalizedText;
  category: 'HOUSING' | 'AGRICULTURE' | 'PENSION' | 'HEALTH' | 'LIVELIHOOD';
  eligibility: LocalizedText;
  status: 'ACTIVE' | 'UPCOMING';
}

export interface MeetingSuggestion {
  id: string;
  meetingId: string;
  authorId: string;
  authorName: string;
  suggestion: string;
  createdAt: string;
}

export interface GramSabhaMeeting {
  id: string;
  title: LocalizedText;
  agenda: LocalizedText;
  scheduledAt: string;
  venue: LocalizedText;
  status: 'UPCOMING' | 'ONGOING' | 'COMPLETED';
  suggestions: MeetingSuggestion[];
}

export interface DevelopmentProject {
  id: string;
  title: LocalizedText;
  wardNumber: string;
  budgetInr: number;
  spentInr: number;
  progressPercent: number;
  status: ProjectStatus;
  startDate: string;
  expectedCompletionDate: string;
}

export interface LocalService {
  id: string;
  businessName: string;
  ownerName: string;
  ownerUserId: string;
  category: 'AGRI_SUPPLY' | 'REPAIR' | 'DAIRY' | 'TAILORING' | 'MEDICAL' | 'CSC';
  wardNumber: string;
  maskedPhone: string;
  description: LocalizedText;
  verificationStatus: 'VERIFIED' | 'PENDING_VERIFICATION' | 'REJECTED';
}

export interface Notification {
  id: string;
  userId: string;
  title: LocalizedText;
  message: LocalizedText;
  category: 'COMPLAINT' | 'NOTICE' | 'MEETING' | 'SYSTEM';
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
