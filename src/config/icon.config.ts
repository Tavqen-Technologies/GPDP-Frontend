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
    iconColor: '#0F3D6E',
    tileBg: '#EBF2F9',
    circularGradient: 'linear-gradient(160deg, #1B5692, #0F3D6E)',
  },
  schemes: {
    iconColor: '#E65100',
    tileBg: '#FFF5EB',
    circularGradient: 'linear-gradient(160deg, #FF7A00, #E65100)',
  },
  agriculture: {
    iconColor: '#138808',
    tileBg: '#ECF7EA',
    circularGradient: 'linear-gradient(160deg, #259B19, #138808)',
  },
  health: {
    iconColor: '#138808',
    tileBg: '#ECF7EA',
    circularGradient: 'linear-gradient(160deg, #259B19, #138808)',
  },
  education: {
    iconColor: '#0F3D6E',
    tileBg: '#EBF2F9',
    circularGradient: 'linear-gradient(160deg, #1B5692, #0F3D6E)',
  },
  emergency: {
    iconColor: '#B91C1C',
    tileBg: '#FEE2E2',
    circularGradient: 'linear-gradient(160deg, #DC2626, #B91C1C)',
  },
  documents: {
    iconColor: '#0F3D6E',
    tileBg: '#EBF2F9',
    circularGradient: 'linear-gradient(160deg, #1B5692, #0F3D6E)',
  },
  trackComplaints: {
    iconColor: '#0F3D6E',
    tileBg: '#EBF2F9',
    circularGradient: 'linear-gradient(160deg, #1B5692, #0F3D6E)',
  },
  waterSupply: {
    iconColor: '#0F3D6E',
    tileBg: '#EBF2F9',
    circularGradient: 'linear-gradient(160deg, #1B5692, #0F3D6E)',
  },
  electricity: {
    iconColor: '#E65100',
    tileBg: '#FFF5EB',
    circularGradient: 'linear-gradient(160deg, #FF7A00, #E65100)',
  },
  complaints: {
    iconColor: '#E65100',
    tileBg: '#FFF2E6',
    circularGradient: 'linear-gradient(160deg, #FF7A00, #E65100)',
  },
  localBusinesses: {
    iconColor: '#138808',
    tileBg: '#ECF7EA',
    circularGradient: 'linear-gradient(160deg, #259B19, #138808)',
  },
  transport: {
    iconColor: '#0F3D6E',
    tileBg: '#EBF2F9',
    circularGradient: 'linear-gradient(160deg, #1B5692, #0F3D6E)',
  },
  notifications: {
    iconColor: '#E65100',
    tileBg: '#FFF5EB',
    circularGradient: 'linear-gradient(160deg, #FF7A00, #E65100)',
  },
  notices: {
    iconColor: '#E65100',
    tileBg: '#FFF5EB',
    circularGradient: 'linear-gradient(160deg, #FF7A00, #E65100)',
  },
  gramSabha: {
    iconColor: '#138808',
    tileBg: '#ECF7EA',
    circularGradient: 'linear-gradient(160deg, #259B19, #138808)',
  },
  projects: {
    iconColor: '#E65100',
    tileBg: '#FFF5EB',
    circularGradient: 'linear-gradient(160deg, #FF7A00, #E65100)',
  },
  members: {
    iconColor: '#0F3D6E',
    tileBg: '#EBF2F9',
    circularGradient: 'linear-gradient(160deg, #1B5692, #0F3D6E)',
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
