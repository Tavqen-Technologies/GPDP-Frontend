import {
  Activity,
  AlertCircle,
  BarChart3,
  Bell,
  Building2,
  Bus,
  Calendar,
  CheckSquare,
  ClipboardCheck,
  ClipboardList,
  Clock,
  Droplets,
  Eye,
  FileCheck,
  FileEdit,
  FilePlus2,
  FileText,
  GraduationCap,
  Hammer,
  HeartPulse,
  Home,
  KeyRound,
  Landmark,
  Layers,
  LayoutDashboard,
  LifeBuoy,
  type LucideIcon,
  Map,
  MapPin,
  Megaphone,
  MessageSquareWarning,
  Power,
  RefreshCw,
  Route,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Sprout,
  Store,
  ToggleRight,
  Upload,
  User,
  UserCheck,
  Users,
  Wallet,
  Zap,
} from 'lucide-react';

export type ServiceDomainKey =
  | 'panchayat'
  | 'schemes'
  | 'agriculture'
  | 'health'
  | 'education'
  | 'emergency'
  | 'documents'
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
    circularGradient: 'linear-gradient(160deg, #429FFF, #1769C2)',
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
    circularGradient: 'linear-gradient(160deg, #F66A55, #C2410C)',
  },
  localBusinesses: {
    iconColor: '#0F766E',
    tileBg: '#CCFBF1',
    circularGradient: 'linear-gradient(160deg, #25B7CC, #036985)',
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
    circularGradient: 'linear-gradient(160deg, #F58819, #D96D0A)',
  },
  gramSabha: {
    iconColor: '#6838A2',
    tileBg: '#F1E8FF',
    circularGradient: 'linear-gradient(160deg, #A477EA, #6838A2)',
  },
  projects: {
    iconColor: '#924400',
    tileBg: '#FFF1DE',
    circularGradient: 'linear-gradient(160deg, #FFB13D, #D97706)',
  },
  members: {
    iconColor: '#1D4ED8',
    tileBg: '#DBEAFE',
    circularGradient: 'linear-gradient(160deg, #648AFF, #3654C7)',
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
  | 'transport';

/**
 * Single consistent Lucide symbol mapping across all 11 GPDP portals.
 * Complaints always share MessageSquareWarning; Notices always share Megaphone; etc.
 */
export const GPDP_ICON_MAP: Record<GpdpIconKey, { icon: LucideIcon; domain: ServiceDomainKey }> = {
  home: { icon: Home, domain: 'panchayat' },
  dashboard: { icon: LayoutDashboard, domain: 'panchayat' },
  panchayat: { icon: Landmark, domain: 'panchayat' },
  notices: { icon: Megaphone, domain: 'notices' },
  announcements: { icon: Megaphone, domain: 'notices' },
  gramSabha: { icon: Users, domain: 'gramSabha' },
  meetings: { icon: Users, domain: 'gramSabha' },
  complaints: { icon: MessageSquareWarning, domain: 'complaints' },
  schemes: { icon: Layers, domain: 'schemes' },
  projects: { icon: Hammer, domain: 'projects' },
  localServices: { icon: Store, domain: 'localBusinesses' },
  services: { icon: Store, domain: 'localBusinesses' },
  listings: { icon: Store, domain: 'localBusinesses' },
  register: { icon: Store, domain: 'localBusinesses' },
  members: { icon: UserCheck, domain: 'members' },
  citizens: { icon: UserCheck, domain: 'members' },
  workers: { icon: UserCheck, domain: 'members' },
  villageProfile: { icon: Landmark, domain: 'panchayat' },
  villages: { icon: Building2, domain: 'panchayat' },
  notifications: { icon: Bell, domain: 'notifications' },
  profile: { icon: User, domain: 'panchayat' },
  settings: { icon: Settings, domain: 'panchayat' },
  reports: { icon: BarChart3, domain: 'documents' },
  budget: { icon: Wallet, domain: 'schemes' },
  approvals: { icon: CheckSquare, domain: 'schemes' },
  tasks: { icon: CheckSquare, domain: 'panchayat' },
  assignments: { icon: CheckSquare, domain: 'panchayat' },
  visits: { icon: MapPin, domain: 'projects' },
  wards: { icon: Map, domain: 'panchayat' },
  documents: { icon: FileText, domain: 'documents' },
  evidence: { icon: FileText, domain: 'documents' },
  followUps: { icon: RefreshCw, domain: 'complaints' },
  updates: { icon: RefreshCw, domain: 'localBusinesses' },
  dataEntry: { icon: FilePlus2, domain: 'documents' },
  applications: { icon: ClipboardList, domain: 'schemes' },
  revisions: { icon: FileEdit, domain: 'complaints' },
  corrections: { icon: FileEdit, domain: 'complaints' },
  summary: { icon: FileCheck, domain: 'agriculture' },
  proposals: { icon: ClipboardCheck, domain: 'gramSabha' },
  deliveries: { icon: Upload, domain: 'notices' },
  allocation: { icon: Upload, domain: 'projects' },
  reminders: { icon: Calendar, domain: 'gramSabha' },
  routes: { icon: Route, domain: 'transport' },
  missedVisits: { icon: AlertCircle, domain: 'emergency' },
  issues: { icon: AlertCircle, domain: 'emergency' },
  attendance: { icon: ClipboardCheck, domain: 'agriculture' },
  progress: { icon: Activity, domain: 'health' },
  requests: { icon: ClipboardList, domain: 'schemes' },
  hours: { icon: Clock, domain: 'localBusinesses' },
  verification: { icon: ShieldCheck, domain: 'agriculture' },
  publicProfile: { icon: Eye, domain: 'localBusinesses' },
  availability: { icon: Power, domain: 'electricity' },
  users: { icon: Users, domain: 'members' },
  roles: { icon: KeyRound, domain: 'education' },
  modules: { icon: ToggleRight, domain: 'panchayat' },
  support: { icon: LifeBuoy, domain: 'complaints' },
  auditLogs: { icon: ShieldCheck, domain: 'documents' },
  accessReview: { icon: UserCheck, domain: 'emergency' },
  agriculture: { icon: Sprout, domain: 'agriculture' },
  health: { icon: HeartPulse, domain: 'health' },
  education: { icon: GraduationCap, domain: 'education' },
  emergency: { icon: ShieldAlert, domain: 'emergency' },
  waterSupply: { icon: Droplets, domain: 'waterSupply' },
  electricity: { icon: Zap, domain: 'electricity' },
  transport: { icon: Bus, domain: 'transport' },
};

export function getGpdpIconMeta(key: string): {
  icon: LucideIcon;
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
