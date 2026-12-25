import type { IconType } from 'react-icons';
import {
  LuActivity,
  LuBuilding2,
  LuBus,
  LuCalendar,
  LuChartBar,
  LuCircleAlert,
  LuClipboardCheck,
  LuClipboardList,
  LuClock,
  LuConstruction,
  LuContactRound,
  LuDroplets,
  LuEye,
  LuFileCheck,
  LuFilePen,
  LuFilePenLine,
  LuFilePlus2,
  LuFileText,
  LuGraduationCap,
  LuHeartPulse,
  LuHouse,
  LuIndianRupee,
  LuKeyRound,
  LuLandmark,
  LuLayoutDashboard,
  LuLifeBuoy,
  LuMap,
  LuMapPin,
  LuMegaphone,
  LuMessageSquareText,
  LuPower,
  LuRefreshCw,
  LuRoute,
  LuSettings,
  LuShieldAlert,
  LuShieldCheck,
  LuSprout,
  LuSquareCheck,
  LuStore,
  LuToggleRight,
  LuUpload,
  LuUser,
  LuUserCheck,
  LuUsers,
  LuUsersRound,
  LuWallet,
  LuWrench,
  LuZap,
  LuBell,
} from 'react-icons/lu';

export type ServiceDomainKey =
  | 'panchayat'
  | 'schemes'
  | 'agriculture'
  | 'health'
  | 'education'
  | 'emergency'
  | 'documents'
  | 'trackComplaints'
  | 'waterSupply'
  | 'electricity'
  | 'complaints'
  | 'localBusinesses'
  | 'transport'
  | 'notifications'
  | 'notices'
  | 'gramSabha'
  | 'projects'
  | 'members';

export interface ServiceIconPalette {
  iconColor: string;
  tileBg: string;
  circularGradient: string;
}

/**
 * Exact service icon colors & 160deg circular gradients from Jivnara_UI_Guide.docx (Page 4).
 */
export const SERVICE_ICON_PALETTES: Record<ServiceDomainKey, ServiceIconPalette> = {
  panchayat: {
    iconColor: '#075A95',
    tileBg: '#E4F3FF',
    circularGradient: 'linear-gradient(160deg, #247BBA, #075A95)',
  },
  schemes: {
    iconColor: '#924400',
    tileBg: '#FFF1DE',
    circularGradient: 'linear-gradient(160deg, #52B7FF, #075A95)',
  },
  agriculture: {
    iconColor: '#19663D',
    tileBg: '#E4F6EB',
    circularGradient: 'linear-gradient(160deg, #4F9E5F, #19663D)',
  },
  health: {
    iconColor: '#15803D',
    tileBg: '#DCFCE7',
    circularGradient: 'linear-gradient(160deg, #4F9E5F, #287744)',
  },
  education: {
    iconColor: '#6838A2',
    tileBg: '#F1E8FF',
    circularGradient: 'linear-gradient(160deg, #A477EA, #6838A2)',
  },
  emergency: {
    iconColor: '#AE1633',
    tileBg: '#FFE8EE',
    circularGradient: 'linear-gradient(160deg, #D51A37, #B51235)',
  },
  documents: {
    iconColor: '#1D4ED8',
    tileBg: '#DBEAFE',
    circularGradient: 'linear-gradient(160deg, #247BBA, #075A95)',
  },
  trackComplaints: {
    iconColor: '#1D4ED8',
    tileBg: '#DBEAFE',
    circularGradient: 'linear-gradient(160deg, #4DA3FF, #2563EB)',
  },
  waterSupply: {
    iconColor: '#036985',
    tileBg: '#CFFAFE',
    circularGradient: 'linear-gradient(160deg, #25B7CC, #036985)',
  },
  electricity: {
    iconColor: '#854D0E',
    tileBg: '#FEF9C3',
    circularGradient: 'linear-gradient(160deg, #FFB13D, #D97706)',
  },
  complaints: {
    iconColor: '#C2410C',
    tileBg: '#FFEDD5',
    circularGradient: 'linear-gradient(160deg, #FF914D, #EA580C)',
  },
  localBusinesses: {
    iconColor: '#0F766E',
    tileBg: '#CCFBF1',
    circularGradient: 'linear-gradient(160deg, #54BFEF, #0369A1)',
  },
  transport: {
    iconColor: '#6D28D9',
    tileBg: '#EDE9FE',
    circularGradient: 'linear-gradient(160deg, #9D5ADB, #7941AD)',
  },
  notifications: {
    iconColor: '#BE185D',
    tileBg: '#FCE7F3',
    circularGradient: 'linear-gradient(160deg, #F58819, #D96D0A)',
  },
  notices: {
    iconColor: '#924400',
    tileBg: '#FFF1DE',
    circularGradient: 'linear-gradient(160deg, #FFB347, #E87912)',
  },
  gramSabha: {
    iconColor: '#6838A2',
    tileBg: '#F1E8FF',
    circularGradient: 'linear-gradient(160deg, #B58AF7, #7C3AED)',
  },
  projects: {
    iconColor: '#924400',
    tileBg: '#FFF1DE',
    circularGradient: 'linear-gradient(160deg, #FFAB63, #D97706)',
  },
  members: {
    iconColor: '#1D4ED8',
    tileBg: '#DBEAFE',
    circularGradient: 'linear-gradient(160deg, #879CFF, #4F46E5)',
  },
};

export type GpdpIconKey =
  | 'home'
  | 'dashboard'
  | 'panchayat'
  | 'notices'
  | 'announcements'
  | 'gramSabha'
  | 'meetings'
  | 'complaints'
  | 'trackComplaints'
  | 'schemes'
  | 'projects'
  | 'localServices'
  | 'services'
  | 'listings'
  | 'register'
  | 'members'
  | 'citizens'
  | 'workers'
  | 'villageProfile'
  | 'villages'
  | 'notifications'
  | 'profile'
  | 'settings'
  | 'reports'
  | 'budget'
  | 'approvals'
  | 'tasks'
  | 'assignments'
  | 'visits'
  | 'wards'
  | 'documents'
  | 'evidence'
  | 'followUps'
  | 'updates'
  | 'dataEntry'
  | 'applications'
  | 'revisions'
  | 'corrections'
  | 'summary'
  | 'proposals'
  | 'deliveries'
  | 'allocation'
  | 'reminders'
  | 'routes'
  | 'missedVisits'
  | 'issues'
  | 'attendance'
  | 'progress'
  | 'requests'
  | 'hours'
  | 'verification'
  | 'publicProfile'
  | 'availability'
  | 'users'
  | 'roles'
  | 'modules'
  | 'support'
  | 'auditLogs'
  | 'accessReview'
  | 'agriculture'
  | 'health'
  | 'education'
  | 'emergency'
  | 'waterSupply'
  | 'electricity'
  | 'transport'
  | 'transparency'
  | 'feedback'
  | 'facilities';

/**
 * Single consistent Lucide symbol mapping across all 11 GPDP portals.
 * Complaints always share MessageSquareWarning; Notices always share Megaphone; etc.
 */
export const GPDP_ICON_MAP: Record<GpdpIconKey, { icon: IconType; domain: ServiceDomainKey }> = {
  home: { icon: LuHouse, domain: 'panchayat' },
  dashboard: { icon: LuLayoutDashboard, domain: 'panchayat' },
  panchayat: { icon: LuLandmark, domain: 'panchayat' },
  notices: { icon: LuMegaphone, domain: 'notices' },
  announcements: { icon: LuMegaphone, domain: 'notices' },
  gramSabha: { icon: LuUsersRound, domain: 'gramSabha' },
  meetings: { icon: LuUsersRound, domain: 'gramSabha' },
  complaints: { icon: LuFilePenLine, domain: 'complaints' },
  trackComplaints: { icon: LuClipboardList, domain: 'trackComplaints' },
  schemes: { icon: LuLandmark, domain: 'schemes' },
  projects: { icon: LuConstruction, domain: 'projects' },
  localServices: { icon: LuWrench, domain: 'localBusinesses' },
  services: { icon: LuStore, domain: 'localBusinesses' },
  listings: { icon: LuStore, domain: 'localBusinesses' },
  register: { icon: LuStore, domain: 'localBusinesses' },
  members: { icon: LuContactRound, domain: 'members' },
  citizens: { icon: LuUserCheck, domain: 'members' },
  workers: { icon: LuUserCheck, domain: 'members' },
  villageProfile: { icon: LuBuilding2, domain: 'panchayat' },
  villages: { icon: LuBuilding2, domain: 'panchayat' },
  notifications: { icon: LuBell, domain: 'notifications' },
  profile: { icon: LuUser, domain: 'panchayat' },
  settings: { icon: LuSettings, domain: 'panchayat' },
  reports: { icon: LuChartBar, domain: 'documents' },
  budget: { icon: LuWallet, domain: 'schemes' },
  approvals: { icon: LuSquareCheck, domain: 'schemes' },
  tasks: { icon: LuSquareCheck, domain: 'panchayat' },
  assignments: { icon: LuSquareCheck, domain: 'panchayat' },
  visits: { icon: LuMapPin, domain: 'projects' },
  wards: { icon: LuMap, domain: 'panchayat' },
  documents: { icon: LuFileText, domain: 'documents' },
  evidence: { icon: LuFileText, domain: 'documents' },
  followUps: { icon: LuRefreshCw, domain: 'complaints' },
  updates: { icon: LuRefreshCw, domain: 'localBusinesses' },
  dataEntry: { icon: LuFilePlus2, domain: 'documents' },
  applications: { icon: LuClipboardList, domain: 'schemes' },
  revisions: { icon: LuFilePen, domain: 'complaints' },
  corrections: { icon: LuFilePen, domain: 'complaints' },
  summary: { icon: LuFileCheck, domain: 'agriculture' },
  proposals: { icon: LuClipboardCheck, domain: 'gramSabha' },
  deliveries: { icon: LuUpload, domain: 'notices' },
  allocation: { icon: LuUpload, domain: 'projects' },
  reminders: { icon: LuCalendar, domain: 'gramSabha' },
  routes: { icon: LuRoute, domain: 'transport' },
  missedVisits: { icon: LuCircleAlert, domain: 'emergency' },
  issues: { icon: LuCircleAlert, domain: 'emergency' },
  attendance: { icon: LuClipboardCheck, domain: 'agriculture' },
  progress: { icon: LuActivity, domain: 'health' },
  requests: { icon: LuClipboardList, domain: 'schemes' },
  hours: { icon: LuClock, domain: 'localBusinesses' },
  verification: { icon: LuShieldCheck, domain: 'agriculture' },
  publicProfile: { icon: LuEye, domain: 'localBusinesses' },
  availability: { icon: LuPower, domain: 'electricity' },
  users: { icon: LuUsers, domain: 'members' },
  roles: { icon: LuKeyRound, domain: 'education' },
  modules: { icon: LuToggleRight, domain: 'panchayat' },
  support: { icon: LuLifeBuoy, domain: 'complaints' },
  auditLogs: { icon: LuShieldCheck, domain: 'documents' },
  accessReview: { icon: LuUserCheck, domain: 'emergency' },
  agriculture: { icon: LuSprout, domain: 'agriculture' },
  health: { icon: LuHeartPulse, domain: 'health' },
  education: { icon: LuGraduationCap, domain: 'education' },
  emergency: { icon: LuShieldAlert, domain: 'emergency' },
  waterSupply: { icon: LuDroplets, domain: 'waterSupply' },
  electricity: { icon: LuZap, domain: 'electricity' },
  transport: { icon: LuBus, domain: 'transport' },
  transparency: { icon: LuIndianRupee, domain: 'schemes' },
  feedback: { icon: LuMessageSquareText, domain: 'complaints' },
  facilities: { icon: LuBuilding2, domain: 'panchayat' },
};

export function getGpdpIconMeta(key: string): {
  icon: IconType;
  domain: ServiceDomainKey;
  palette: ServiceIconPalette;
} {
  const entry = GPDP_ICON_MAP[key as GpdpIconKey] ?? GPDP_ICON_MAP.panchayat;
  return {
    icon: entry.icon,
    domain: entry.domain,
    palette: SERVICE_ICON_PALETTES[entry.domain],
  };
}
