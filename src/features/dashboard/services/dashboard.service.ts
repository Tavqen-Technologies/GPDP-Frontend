import { API_ENDPOINTS } from '@/services/api/endpoints';
import { apiGet } from '@/services/api/request';
import type {
  Complaint,
  DevelopmentProject,
  GramSabhaMeeting,
  LocalService,
  Notice,
  PanchayatMember,
  Scheme,
  Village,
} from '@/types';

export interface CitizenDashboardPayload {
  village: Village;
  summary: {
    totalComplaintsCount?: number;
    pendingComplaintsCount?: number;
    resolvedComplaintsCount?: number;
    openComplaintsCount: number;
    activeNoticesCount: number;
    upcomingMeetingsCount: number;
    ongoingProjectsCount: number;
    unreadNotificationsCount: number;
  };
  importantAnnouncement: Notice | null;
  latestNotices: Notice[];
  recentComplaints?: Complaint[];
  activeProjects?: DevelopmentProject[];
  upcomingMeeting: GramSabhaMeeting | null;
  featuredSchemes: Scheme[];
  keyRepresentatives: PanchayatMember[];
}

export interface CitizenSearchPayload {
  notices: Notice[];
  schemes: Scheme[];
  meetings: GramSabhaMeeting[];
  complaints: Complaint[];
  projects: DevelopmentProject[];
  services: LocalService[];
}

export const dashboardService = {
  getDashboard: (userId?: string) =>
    apiGet<CitizenDashboardPayload>(API_ENDPOINTS.CITIZEN.DASHBOARD, {
      headers: userId ? { 'x-mock-user-id': userId } : undefined,
    }),

  searchPortal: (query: string, userId?: string) =>
    apiGet<CitizenSearchPayload>(API_ENDPOINTS.CITIZEN.SEARCH, {
      params: { q: query },
      headers: userId ? { 'x-mock-user-id': userId } : undefined,
    }),
};
