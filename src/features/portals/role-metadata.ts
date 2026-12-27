import { ROUTES } from '@/config/routes.config';
import { USER_ROLES, type UserRole } from '@/types';
import type { PortalNavItemConfig, PortalRoleMeta, PortalRoleSlug } from './types';

function createCommonRoleLinks(prefix: string): {
  verifyOtpRoute: string;
  pendingRoute: string;
  accessDeniedRoute: string;
  selectRoleRoute: string;
  dashboardRoute: string;
  notificationsRoute: string;
  profileRoute: string;
  settingsRoute: string;
} {
  return {
    verifyOtpRoute: `${prefix}/verify-otp`,
    pendingRoute: `${prefix}/pending-verification`,
    accessDeniedRoute: `${prefix}/access-denied`,
    selectRoleRoute: `${prefix}/select-role`,
    dashboardRoute: `${prefix}/dashboard`,
    notificationsRoute: `${prefix}/notifications`,
    profileRoute: `${prefix}/profile`,
    settingsRoute: `${prefix}/settings`,
  };
}

function makeNav(
  rolePrefix: string,
  items: Array<
    Omit<PortalNavItemConfig, 'href'> & {
      path?: string;
    }
  >,
): readonly PortalNavItemConfig[] {
  return items.map((item) => ({
    ...item,
    href: item.path ? `${rolePrefix}/${item.path}` : `${rolePrefix}/${item.moduleSlug}`,
  }));
}

export const PORTAL_ROLE_METADATA: Record<PortalRoleSlug, PortalRoleMeta> = {
  sachiv: {
    role: USER_ROLES.SACHIV,
    slug: 'sachiv',
    authKind: 'OFFICIAL_INVITATION',
    demoInvitationCode: 'INV-SACHIV-2026',
    demoMobile: '9876542203',
    demoOtp: '123456',
    title: { hi: 'ग्राम पंचायत सचिव', en: 'Gram Panchayat Sachiv' },
    subtitle: { hi: 'प्रशासनिक एवं अभिलेख प्रबंधन', en: 'Administration & Official Records' },
    portalName: { hi: 'सचिव पोर्टल', en: 'Sachiv Portal' },
    responsibility: {
      hi: 'सूचना प्रकाशन, ग्राम सभा कार्यवृत्त, शिकायत आवंटन, योजना व व्यवसाय सत्यापन।',
      en: 'Notice publishing, Gram Sabha minutes, grievance routing, scheme & business verification.',
    },
    rootRoute: ROUTES.SACHIV.ROOT,
    ...createCommonRoleLinks(ROUTES.SACHIV.ROOT),
    navItems: makeNav(ROUTES.SACHIV.ROOT, [
      { id: 'dashboard', flowId: 'SC00', moduleSlug: 'dashboard', labelHi: 'डैशबोर्ड', labelEn: 'Dashboard', iconKey: 'dashboard' },
      { id: 'notices', flowId: 'SC01', moduleSlug: 'notices', labelHi: 'सूचना प्रबंधन', labelEn: 'Notices', iconKey: 'notices' },
      { id: 'gram-sabha', flowId: 'SC02', moduleSlug: 'gram-sabha', labelHi: 'ग्राम सभा', labelEn: 'Gram Sabha', iconKey: 'gramSabha' },
      { id: 'complaints', flowId: 'SC03', moduleSlug: 'complaints', labelHi: 'शिकायत कतार', labelEn: 'Complaints', iconKey: 'complaints' },
      { id: 'citizens', flowId: 'SC04', moduleSlug: 'citizens', labelHi: 'नागरिक अभिलेख', labelEn: 'Citizen Records', iconKey: 'citizens' },
      { id: 'projects', flowId: 'SC05', moduleSlug: 'projects', labelHi: 'विकास कार्य', labelEn: 'Projects', iconKey: 'projects' },
      { id: 'schemes', flowId: 'SC06', moduleSlug: 'schemes', labelHi: 'योजनाएं', labelEn: 'Schemes', iconKey: 'schemes' },
      { id: 'services', flowId: 'SC07', moduleSlug: 'services', labelHi: 'व्यवसाय व सेवा', labelEn: 'Service Directory', iconKey: 'services' },
      { id: 'labours', flowId: 'SC-LAB', moduleSlug: 'labours', labelHi: 'श्रमिक अवलोकन', labelEn: 'Labour Overview', iconKey: 'workers' },
      { id: 'attendance', flowId: 'SC-ATT', moduleSlug: 'attendance', labelHi: 'उपस्थिति रिपोर्ट', labelEn: 'Attendance Reports', iconKey: 'attendance' },
      { id: 'labour-documents', flowId: 'SC-LDOC', moduleSlug: 'labour-documents', labelHi: 'श्रमिक दस्तावेज़', labelEn: 'Labour Documents', iconKey: 'documents' },
      { id: 'work-reports', flowId: 'SC-DWR', moduleSlug: 'work-reports', labelHi: 'दैनिक कार्य रिपोर्ट', labelEn: 'Daily Work Reports', iconKey: 'progress' },
      { id: 'reports', flowId: 'SC08', moduleSlug: 'reports', labelHi: 'रिपोर्ट', labelEn: 'Reports', iconKey: 'reports' },
      { id: 'users', flowId: 'SC-USR', moduleSlug: 'users', labelHi: 'कर्मचारी व व्यवसाय खाते', labelEn: 'User Management', iconKey: 'users' },
      { id: 'notifications', flowId: 'SC-NTF', moduleSlug: 'notifications', labelHi: 'अधिसूचनाएं', labelEn: 'Notifications', iconKey: 'notifications' },
      { id: 'profile', flowId: 'SC09', moduleSlug: 'profile', labelHi: 'मेरी प्रोफ़ाइल', labelEn: 'Profile', iconKey: 'profile' },
      { id: 'settings', flowId: 'SC10', moduleSlug: 'settings', labelHi: 'सेटिंग्स', labelEn: 'Settings', iconKey: 'settings' },
    ]),
    mobileBottomNavIds: ['dashboard', 'notices', 'complaints', 'projects', 'profile'],
  },

  'up-sarpanch': {
    role: USER_ROLES.UP_SARPANCH,
    slug: 'up-sarpanch',
    authKind: 'OFFICIAL_INVITATION',
    demoInvitationCode: 'INV-UPSARPANCH-2026',
    demoMobile: '9876542202',
    demoOtp: '123456',
    defaultScopeWard: '05',
    title: { hi: 'उप-सरपंच', en: 'Up-Sarpanch' },
    subtitle: { hi: 'वार्ड समन्वय एवं कार्य निरीक्षण', en: 'Ward Coordination & Field Oversight' },
    portalName: { hi: 'उप-सरपंच पोर्टल', en: 'Up-Sarpanch Portal' },
    responsibility: {
      hi: 'सौंपे गए कार्य, स्थल निरीक्षण, वार्ड समस्या समन्वय और स्टाफ फॉलो-अप।',
      en: 'Delegated tasks, project field visits, ward issue follow-up and review.',
    },
    rootRoute: ROUTES.UP_SARPANCH.ROOT,
    ...createCommonRoleLinks(ROUTES.UP_SARPANCH.ROOT),
    navItems: makeNav(ROUTES.UP_SARPANCH.ROOT, [
      { id: 'dashboard', flowId: 'US00', moduleSlug: 'dashboard', labelHi: 'डैशबोर्ड', labelEn: 'Dashboard', iconKey: 'dashboard' },
      { id: 'tasks', flowId: 'US01', moduleSlug: 'tasks', labelHi: 'सौंपे गए कार्य', labelEn: 'Delegated Tasks', iconKey: 'tasks' },
      { id: 'visits', flowId: 'US02', moduleSlug: 'visits', labelHi: 'स्थल निरीक्षण', labelEn: 'Project Visits', iconKey: 'visits' },
      { id: 'ward-issues', flowId: 'US03', moduleSlug: 'ward-issues', labelHi: 'वार्ड समस्याएं', labelEn: 'Ward Issues', iconKey: 'wards' },
      { id: 'gram-sabha', flowId: 'US04', moduleSlug: 'gram-sabha', labelHi: 'ग्राम सभा', labelEn: 'Gram Sabha', iconKey: 'gramSabha' },
      { id: 'documents', flowId: 'US05', moduleSlug: 'documents', labelHi: 'दस्तावेज़ समीक्षा', labelEn: 'Document Review', iconKey: 'documents' },
      { id: 'follow-ups', flowId: 'US06', moduleSlug: 'follow-ups', labelHi: 'स्टाफ फॉलो-अप', labelEn: 'Staff Follow-Up', iconKey: 'followUps' },
      { id: 'notifications', flowId: 'US07', moduleSlug: 'notifications', labelHi: 'अधिसूचनाएं', labelEn: 'Alerts', iconKey: 'notifications' },
      { id: 'reports', flowId: 'US08', moduleSlug: 'reports', labelHi: 'रिपोर्ट', labelEn: 'Reports', iconKey: 'reports' },
      { id: 'profile', flowId: 'US09', moduleSlug: 'profile', labelHi: 'मेरी प्रोफ़ाइल', labelEn: 'Profile', iconKey: 'profile' },
      { id: 'settings', flowId: 'US10', moduleSlug: 'settings', labelHi: 'सेटिंग्स', labelEn: 'Settings', iconKey: 'settings' },
    ]),
    mobileBottomNavIds: ['dashboard', 'tasks', 'visits', 'ward-issues', 'profile'],
  },

  'sahayak-sachiv': {
    role: USER_ROLES.SAHAYAK_SACHIV,
    slug: 'sahayak-sachiv',
    authKind: 'OFFICIAL_INVITATION',
    demoInvitationCode: 'INV-SAHAYAK-2026',
    demoMobile: '9876542204',
    demoOtp: '123456',
    title: { hi: 'सहायक सचिव', en: 'Sahayak Sachiv' },
    subtitle: { hi: 'डेटा प्रविष्टि एवं आवेदन सहायता', en: 'Data Entry & Application Support' },
    portalName: { hi: 'सहायक सचिव पोर्टल', en: 'Sahayak Sachiv Portal' },
    responsibility: {
      hi: 'डेटा प्रविष्टि, आवेदन जांच, दस्तावेज़ अपलोड, ड्राफ्ट सूचना और संशोधन कतार।',
      en: 'Citizen data entry, application screening, document upload, notice drafts & revisions.',
    },
    rootRoute: ROUTES.SAHAYAK_SACHIV.ROOT,
    ...createCommonRoleLinks(ROUTES.SAHAYAK_SACHIV.ROOT),
    navItems: makeNav(ROUTES.SAHAYAK_SACHIV.ROOT, [
      { id: 'dashboard', flowId: 'SS00', moduleSlug: 'dashboard', labelHi: 'डैशबोर्ड', labelEn: 'Dashboard', iconKey: 'dashboard' },
      { id: 'data-entry', flowId: 'SS01', moduleSlug: 'data-entry', labelHi: 'डेटा प्रविष्टि', labelEn: 'Data Entry', iconKey: 'dataEntry' },
      { id: 'applications', flowId: 'SS02', moduleSlug: 'applications', labelHi: 'आवेदन जांच', labelEn: 'Applications', iconKey: 'applications' },
      { id: 'documents', flowId: 'SS03', moduleSlug: 'documents', labelHi: 'दस्तावेज़ अपलोड', labelEn: 'Documents', iconKey: 'documents' },
      { id: 'notices', flowId: 'SS04', moduleSlug: 'notices', labelHi: 'ड्राफ्ट सूचनाएं', labelEn: 'Notice Drafts', iconKey: 'notices' },
      { id: 'meetings', flowId: 'SS05', moduleSlug: 'meetings', labelHi: 'बैठक सहायता', labelEn: 'Meeting Support', iconKey: 'meetings' },
      { id: 'projects', flowId: 'SS06', moduleSlug: 'projects', labelHi: 'परियोजना सहायता', labelEn: 'Project Support', iconKey: 'projects' },
      { id: 'revisions', flowId: 'SS07', moduleSlug: 'revisions', labelHi: 'संशोधन कतार', labelEn: 'Revisions', iconKey: 'revisions' },
      { id: 'summary', flowId: 'SS08', moduleSlug: 'summary', labelHi: 'दैनिक सारांश', labelEn: 'Daily Summary', iconKey: 'summary' },
      { id: 'notifications', flowId: 'SS-NTF', moduleSlug: 'notifications', labelHi: 'अधिसूचनाएं', labelEn: 'Notifications', iconKey: 'notifications' },
      { id: 'profile', flowId: 'SS09', moduleSlug: 'profile', labelHi: 'मेरी प्रोफ़ाइल', labelEn: 'Profile', iconKey: 'profile' },
      { id: 'settings', flowId: 'SS10', moduleSlug: 'settings', labelHi: 'सेटिंग्स', labelEn: 'Settings', iconKey: 'settings' },
    ]),
    mobileBottomNavIds: ['dashboard', 'data-entry', 'applications', 'revisions', 'profile'],
  },

  panch: {
    role: USER_ROLES.PANCH,
    slug: 'panch',
    authKind: 'OFFICIAL_INVITATION',
    demoInvitationCode: 'INV-PANCH-2026',
    demoMobile: '9876542205',
    demoOtp: '123456',
    defaultScopeWard: '07',
    title: { hi: 'वार्ड पंच', en: 'Ward Panch' },
    subtitle: { hi: 'वार्ड 07 प्रतिनिधित्व एवं निगरानी', en: 'Ward 07 Representation & Oversight' },
    portalName: { hi: 'वार्ड पंच पोर्टल', en: 'Ward Panch Portal' },
    responsibility: {
      hi: 'अपने वार्ड की शिकायत समीक्षा, विकास प्रस्ताव, ग्राम सभा फीडबैक और कार्य निगरानी।',
      en: 'Ward-scoped grievance checks, proposals, Gram Sabha feedback and local works review.',
    },
    rootRoute: ROUTES.PANCH.ROOT,
    ...createCommonRoleLinks(ROUTES.PANCH.ROOT),
    navItems: makeNav(ROUTES.PANCH.ROOT, [
      { id: 'dashboard', flowId: 'P00', moduleSlug: 'dashboard', labelHi: 'डैशबोर्ड', labelEn: 'Dashboard', iconKey: 'dashboard' },
      { id: 'ward', flowId: 'P01', moduleSlug: 'ward', labelHi: 'मेरा वार्ड 07', labelEn: 'Ward Overview', iconKey: 'wards' },
      { id: 'complaints', flowId: 'P02', moduleSlug: 'complaints', labelHi: 'वार्ड शिकायतें', labelEn: 'Ward Complaints', iconKey: 'complaints' },
      { id: 'proposals', flowId: 'P03', moduleSlug: 'proposals', labelHi: 'वार्ड प्रस्ताव', labelEn: 'Ward Proposals', iconKey: 'proposals' },
      { id: 'gram-sabha', flowId: 'P04', moduleSlug: 'gram-sabha', labelHi: 'ग्राम सभा', labelEn: 'Gram Sabha', iconKey: 'gramSabha' },
      { id: 'projects', flowId: 'P05', moduleSlug: 'projects', labelHi: 'वार्ड विकास कार्य', labelEn: 'Ward Projects', iconKey: 'projects' },
      { id: 'notices', flowId: 'P06', moduleSlug: 'notices', labelHi: 'वार्ड सूचनाएं', labelEn: 'Notices', iconKey: 'notices' },
      { id: 'tasks', flowId: 'P07', moduleSlug: 'tasks', labelHi: 'सौंपे गए कार्य', labelEn: 'Assigned Tasks', iconKey: 'tasks' },
      { id: 'follow-ups', flowId: 'P08', moduleSlug: 'follow-ups', labelHi: 'फॉलो-अप', labelEn: 'Follow-Up', iconKey: 'followUps' },
      { id: 'notifications', flowId: 'P-NTF', moduleSlug: 'notifications', labelHi: 'अधिसूचनाएं', labelEn: 'Notifications', iconKey: 'notifications' },
      { id: 'profile', flowId: 'P09', moduleSlug: 'profile', labelHi: 'मेरी प्रोफ़ाइल', labelEn: 'Profile', iconKey: 'profile' },
      { id: 'settings', flowId: 'P10', moduleSlug: 'settings', labelHi: 'सेटिंग्स', labelEn: 'Settings', iconKey: 'settings' },
    ]),
    mobileBottomNavIds: ['dashboard', 'ward', 'complaints', 'proposals', 'profile'],
  },

  kotwar: {
    role: USER_ROLES.KOTWAR,
    slug: 'kotwar',
    authKind: 'OFFICIAL_INVITATION',
    demoInvitationCode: 'INV-KOTWAR-2026',
    demoMobile: '9876542206',
    demoOtp: '123456',
    title: { hi: 'ग्राम कोटवार', en: 'Gram Kotwar' },
    subtitle: { hi: 'सूचना वितरण एवं मुनादी सेवा', en: 'Notice Delivery & Village Announcements' },
    portalName: { hi: 'कोटवार फील्ड पोर्टल', en: 'Kotwar Field Portal' },
    responsibility: {
      hi: 'घर-घर सूचना वितरण, सार्वजनिक मुनादी, मार्ग योजना, साक्ष्य अपलोड व दैनिक रिपोर्ट।',
      en: 'Door-to-door notice delivery, approved announcements, route plan & field evidence.',
    },
    rootRoute: ROUTES.KOTWAR.ROOT,
    ...createCommonRoleLinks(ROUTES.KOTWAR.ROOT),
    navItems: makeNav(ROUTES.KOTWAR.ROOT, [
      { id: 'dashboard', flowId: 'K00', moduleSlug: 'dashboard', labelHi: 'डैशबोर्ड', labelEn: 'Dashboard', iconKey: 'dashboard' },
      { id: 'assignments', flowId: 'K01', moduleSlug: 'assignments', labelHi: 'दैनिक कार्य', labelEn: 'Assignments', iconKey: 'assignments' },
      { id: 'deliveries', flowId: 'K02', moduleSlug: 'deliveries', labelHi: 'सूचना वितरण', labelEn: 'Notice Delivery', iconKey: 'deliveries' },
      { id: 'announcements', flowId: 'K03', moduleSlug: 'announcements', labelHi: 'सार्वजनिक मुनादी', labelEn: 'Announcements', iconKey: 'announcements' },
      { id: 'reminders', flowId: 'K04', moduleSlug: 'reminders', labelHi: 'बैठक अनुस्मारक', labelEn: 'Meeting Reminders', iconKey: 'reminders' },
      { id: 'routes', flowId: 'K05', moduleSlug: 'routes', labelHi: 'मार्ग योजना', labelEn: 'Route Plan', iconKey: 'routes' },
      { id: 'evidence', flowId: 'K06', moduleSlug: 'evidence', labelHi: 'वितरण प्रमाण', labelEn: 'Delivery Evidence', iconKey: 'evidence' },
      { id: 'missed-visits', flowId: 'K07', moduleSlug: 'missed-visits', labelHi: 'छूटे भ्रमण', labelEn: 'Missed Visits', iconKey: 'missedVisits' },
      { id: 'reports', flowId: 'K08', moduleSlug: 'reports', labelHi: 'दैनिक रिपोर्ट', labelEn: 'Daily Report', iconKey: 'reports' },
      { id: 'notifications', flowId: 'K-NTF', moduleSlug: 'notifications', labelHi: 'अधिसूचनाएं', labelEn: 'Notifications', iconKey: 'notifications' },
      { id: 'profile', flowId: 'K09', moduleSlug: 'profile', labelHi: 'मेरी प्रोफ़ाइल', labelEn: 'Profile', iconKey: 'profile' },
      { id: 'settings', flowId: 'K10', moduleSlug: 'settings', labelHi: 'सेटिंग्स', labelEn: 'Settings', iconKey: 'settings' },
    ]),
    mobileBottomNavIds: ['dashboard', 'deliveries', 'announcements', 'routes', 'reports'],
  },

  grs: {
    role: USER_ROLES.GRS,
    slug: 'grs',
    authKind: 'OFFICIAL_INVITATION',
    demoInvitationCode: 'INV-GRS-2026',
    demoMobile: '9876542208',
    demoOtp: '123456',
    title: { hi: 'ग्राम रोजगार सहायक (GRS)', en: 'Gram Rojgar Sahayak (GRS)' },
    subtitle: { hi: 'मनरेगा एवं रोजगार समन्वय', en: 'MGNREGA & Employment Coordination' },
    portalName: { hi: 'GRS पोर्टल', en: 'GRS Portal' },
    responsibility: {
      hi: 'रोजगार मांग, श्रमिक अभिलेख, कार्य आवंटन, मेट उपस्थिति सत्यापन व मस्टर रिपोर्ट।',
      en: 'Work demand, worker records, Mate work allocation, attendance verification & reports.',
    },
    rootRoute: ROUTES.GRS.ROOT,
    ...createCommonRoleLinks(ROUTES.GRS.ROOT),
    navItems: makeNav(ROUTES.GRS.ROOT, [
      { id: 'dashboard', flowId: 'G00', moduleSlug: 'dashboard', labelHi: 'डैशबोर्ड', labelEn: 'Dashboard', iconKey: 'dashboard' },
      { id: 'requests', flowId: 'G01', moduleSlug: 'requests', labelHi: 'रोजगार मांग', labelEn: 'Employment Requests', iconKey: 'requests' },
      { id: 'labours', flowId: 'G02', moduleSlug: 'labours', labelHi: 'श्रमिक प्रबंधन', labelEn: 'Labour Management', iconKey: 'workers' },
      { id: 'allocation', flowId: 'G03', moduleSlug: 'allocation', labelHi: 'कार्य आवंटन', labelEn: 'Work Allocation', iconKey: 'allocation' },
      { id: 'attendance', flowId: 'G04', moduleSlug: 'attendance', labelHi: 'उपस्थिति सत्यापन', labelEn: 'Attendance Review', iconKey: 'attendance' },
      { id: 'documents', flowId: 'G-DOC', moduleSlug: 'documents', labelHi: 'श्रमिक दस्तावेज़', labelEn: 'Labour Documents', iconKey: 'documents' },
      { id: 'work-reports', flowId: 'G-DWR', moduleSlug: 'work-reports', labelHi: 'दैनिक कार्य रिपोर्ट', labelEn: 'Daily Work Reports', iconKey: 'summary' },
      { id: 'progress', flowId: 'G05', moduleSlug: 'progress', labelHi: 'प्रगति समीक्षा', labelEn: 'Progress Reports', iconKey: 'progress' },
      { id: 'issues', flowId: 'G06', moduleSlug: 'issues', labelHi: 'कार्यस्थल समस्याएं', labelEn: 'Site Issues', iconKey: 'issues' },
      { id: 'corrections', flowId: 'G07', moduleSlug: 'corrections', labelHi: 'सुधार अनुरोध', labelEn: 'Corrections', iconKey: 'corrections' },
      { id: 'reports', flowId: 'G08', moduleSlug: 'reports', labelHi: 'मनरेगा रिपोर्ट', labelEn: 'Reports', iconKey: 'reports' },
      { id: 'users', flowId: 'G-USR', moduleSlug: 'users', labelHi: 'मेट खाता प्रबंधन', labelEn: 'Mate Management', iconKey: 'users' },
      { id: 'notifications', flowId: 'G-NTF', moduleSlug: 'notifications', labelHi: 'अधिसूचनाएं', labelEn: 'Notifications', iconKey: 'notifications' },
      { id: 'profile', flowId: 'G09', moduleSlug: 'profile', labelHi: 'मेरी प्रोफ़ाइल', labelEn: 'Profile', iconKey: 'profile' },
      { id: 'settings', flowId: 'G10', moduleSlug: 'settings', labelHi: 'सेटिंग्स', labelEn: 'Settings', iconKey: 'settings' },
    ]),
    mobileBottomNavIds: ['dashboard', 'labours', 'attendance', 'documents', 'work-reports'],
  },

  mate: {
    role: USER_ROLES.MATE,
    slug: 'mate',
    authKind: 'OFFICIAL_INVITATION',
    demoInvitationCode: 'INV-MATE-2026',
    demoMobile: '9876542207',
    demoOtp: '123456',
    defaultScopeWard: '09',
    title: { hi: 'मनरेगा मेट', en: 'MGNREGA Mate' },
    subtitle: { hi: 'कार्यस्थल उपस्थिति एवं प्रगति', en: 'Site Attendance & Work Progress' },
    portalName: { hi: 'मेट फील्ड पोर्टल', en: 'Mate Field Portal' },
    responsibility: {
      hi: 'आवंटित कार्य, श्रमिक प्रबंधन, दैनिक उपस्थिति, दस्तावेज़ अपलोड और कार्य रिपोर्ट।',
      en: 'Assigned works, labour registration, daily attendance, documents & work reports.',
    },
    rootRoute: ROUTES.MATE.ROOT,
    ...createCommonRoleLinks(ROUTES.MATE.ROOT),
    navItems: makeNav(ROUTES.MATE.ROOT, [
      { id: 'dashboard', flowId: 'M00', moduleSlug: 'dashboard', labelHi: 'डैशबोर्ड', labelEn: 'Dashboard', iconKey: 'dashboard' },
      { id: 'works', flowId: 'M01', moduleSlug: 'works', labelHi: 'मेरे आवंटित कार्य', labelEn: 'My Assigned Works', iconKey: 'assignments' },
      { id: 'labours', flowId: 'M02', moduleSlug: 'labours', labelHi: 'श्रमिक प्रबंधन', labelEn: 'Labour Management', iconKey: 'workers' },
      { id: 'attendance', flowId: 'M03', moduleSlug: 'attendance', labelHi: 'उपस्थिति दर्ज करें', labelEn: 'Mark Attendance', iconKey: 'attendance' },
      { id: 'attendance-history', flowId: 'M04', moduleSlug: 'attendance-history', path: 'attendance/history', labelHi: 'उपस्थिति इतिहास', labelEn: 'Attendance History', iconKey: 'requests' },
      { id: 'documents', flowId: 'M05', moduleSlug: 'documents', labelHi: 'श्रमिक दस्तावेज़', labelEn: 'Labour Documents', iconKey: 'documents' },
      { id: 'work-reports', flowId: 'M06', moduleSlug: 'work-reports', labelHi: 'दैनिक कार्य रिपोर्ट', labelEn: 'Daily Work Reports', iconKey: 'summary' },
      { id: 'progress', flowId: 'M07', moduleSlug: 'progress', labelHi: 'कार्य प्रगति', labelEn: 'Work Progress', iconKey: 'progress' },
      { id: 'worksite-photos', flowId: 'M08', moduleSlug: 'worksite-photos', labelHi: 'कार्यस्थल फ़ोटो', labelEn: 'Worksite Photos', iconKey: 'evidence' },
      { id: 'notifications', flowId: 'M-NTF', moduleSlug: 'notifications', labelHi: 'अधिसूचनाएं', labelEn: 'Notifications', iconKey: 'notifications' },
      { id: 'profile', flowId: 'M09', moduleSlug: 'profile', labelHi: 'मेरी प्रोफ़ाइल', labelEn: 'My Profile', iconKey: 'profile' },
    ]),
    mobileBottomNavIds: ['dashboard', 'works', 'labours', 'attendance', 'work-reports'],
  },

  business: {
    role: USER_ROLES.BUSINESS_OWNER,
    slug: 'business',
    authKind: 'BUSINESS_OTP',
    demoMobile: '9876543219',
    demoOtp: '123456',
    defaultScopeWard: '03',
    title: { hi: 'स्थानीय व्यवसाय स्वामी', en: 'Local Business Owner' },
    subtitle: { hi: 'नागरिक सेवा निर्देशिका प्रबंधन', en: 'Local Service Directory Management' },
    portalName: { hi: 'व्यवसाय पोर्टल', en: 'Business Owner Portal' },
    responsibility: {
      hi: 'व्यवसाय पंजीकरण, सेवा सूची, खुलने का समय, सत्यापन स्थिति व उपलब्धता नियंत्रण।',
      en: 'Business registration, service listings, hours, verification status & availability.',
    },
    rootRoute: ROUTES.BUSINESS.ROOT,
    ...createCommonRoleLinks(ROUTES.BUSINESS.ROOT),
    navItems: makeNav(ROUTES.BUSINESS.ROOT, [
      { id: 'dashboard', flowId: 'B00', moduleSlug: 'dashboard', labelHi: 'डैशबोर्ड', labelEn: 'Dashboard', iconKey: 'dashboard' },
      { id: 'register', flowId: 'B01', moduleSlug: 'register', labelHi: 'व्यवसाय पंजीकरण', labelEn: 'Register Business', iconKey: 'register' },
      { id: 'listings', flowId: 'B02', moduleSlug: 'listings', labelHi: 'मेरी सेवा सूची', labelEn: 'Service Listings', iconKey: 'listings' },
      { id: 'hours', flowId: 'B03', moduleSlug: 'hours', labelHi: 'कार्य समय', labelEn: 'Business Hours', iconKey: 'hours' },
      { id: 'verification', flowId: 'B04', moduleSlug: 'verification', labelHi: 'सत्यापन स्थिति', labelEn: 'Verification', iconKey: 'verification' },
      { id: 'public-profile', flowId: 'B05', moduleSlug: 'public-profile', labelHi: 'सार्वजनिक प्रोफ़ाइल', labelEn: 'Public Profile', iconKey: 'publicProfile' },
      { id: 'updates', flowId: 'B06', moduleSlug: 'updates', labelHi: 'विवरण अद्यतन', labelEn: 'Updates', iconKey: 'updates' },
      { id: 'notifications', flowId: 'B07', moduleSlug: 'notifications', labelHi: 'अधिसूचनाएं', labelEn: 'Notifications', iconKey: 'notifications' },
      { id: 'availability', flowId: 'B08', moduleSlug: 'availability', labelHi: 'उपलब्धता', labelEn: 'Availability', iconKey: 'availability' },
      { id: 'profile', flowId: 'B09', moduleSlug: 'profile', labelHi: 'मेरी प्रोफ़ाइल', labelEn: 'Profile', iconKey: 'profile' },
      { id: 'settings', flowId: 'B10', moduleSlug: 'settings', labelHi: 'सेटिंग्स', labelEn: 'Settings', iconKey: 'settings' },
    ]),
    mobileBottomNavIds: ['dashboard', 'listings', 'availability', 'verification', 'profile'],
  },

  admin: {
    role: USER_ROLES.TAVQEN_ADMIN,
    slug: 'admin',
    authKind: 'ADMIN_CREDENTIAL',
    demoAdminId: 'admin@tavqen.demo',
    demoPasscode: 'demo-pass-2026',
    title: { hi: 'TAVQEN सुपर एडमिन', en: 'TAVQEN Super Admin' },
    subtitle: { hi: 'प्लेटफ़ॉर्म प्रशासन एवं सुरक्षा', en: 'Platform Governance & Security' },
    portalName: { hi: 'TAVQEN एडमिन पोर्टल', en: 'TAVQEN Admin Console' },
    responsibility: {
      hi: 'उपयोगकर्ता खाते, भूमिका अनुमतियां, ग्राम विन्यास, मॉड्यूल ध्वज और ऑडिट लॉग।',
      en: 'Accounts, role permission matrix, village settings, module flags & audit logs.',
    },
    rootRoute: ROUTES.ADMIN.ROOT,
    ...createCommonRoleLinks(ROUTES.ADMIN.ROOT),
    navItems: makeNav(ROUTES.ADMIN.ROOT, [
      { id: 'dashboard', flowId: 'A00', moduleSlug: 'dashboard', labelHi: 'डैशबोर्ड', labelEn: 'Dashboard', iconKey: 'dashboard' },
      { id: 'users', flowId: 'A01', moduleSlug: 'users', labelHi: 'उपयोगकर्ता खाते', labelEn: 'Accounts', iconKey: 'users' },
      { id: 'panchayats', flowId: 'A-PAN', moduleSlug: 'panchayats', labelHi: 'ग्राम पंचायतें', labelEn: 'Panchayats', iconKey: 'villages' },
      { id: 'roles', flowId: 'A02', moduleSlug: 'roles', labelHi: 'भूमिका अनुमतियां', labelEn: 'Role Permissions', iconKey: 'roles' },
      { id: 'villages', flowId: 'A03', moduleSlug: 'villages', labelHi: 'ग्राम सेटिंग्स', labelEn: 'Village Settings', iconKey: 'villages' },
      { id: 'modules', flowId: 'A04', moduleSlug: 'modules', labelHi: 'मॉड्यूल नियंत्रण', labelEn: 'Module Settings', iconKey: 'modules' },
      { id: 'notifications', flowId: 'A05', moduleSlug: 'notifications', labelHi: 'अधिसूचनाएं', labelEn: 'Notifications', iconKey: 'notifications' },
      { id: 'support', flowId: 'A06', moduleSlug: 'support', labelHi: 'सहायता टिकट', labelEn: 'Support Tickets', iconKey: 'support' },
      { id: 'audit-logs', flowId: 'A07', moduleSlug: 'audit-logs', labelHi: 'ऑडिट लॉग', labelEn: 'Audit Logs', iconKey: 'auditLogs' },
      { id: 'access-review', flowId: 'A08', moduleSlug: 'access-review', labelHi: 'पहुंच समीक्षा', labelEn: 'Access Review', iconKey: 'accessReview' },
      { id: 'profile', flowId: 'A09', moduleSlug: 'profile', labelHi: 'मेरी प्रोफ़ाइल', labelEn: 'Profile', iconKey: 'profile' },
      { id: 'settings', flowId: 'A10', moduleSlug: 'settings', labelHi: 'सेटिंग्स', labelEn: 'Settings', iconKey: 'settings' },
    ]),
    mobileBottomNavIds: ['dashboard', 'users', 'roles', 'audit-logs', 'profile'],
  },
};

export function getPortalMetaBySlug(slug: PortalRoleSlug): PortalRoleMeta {
  return PORTAL_ROLE_METADATA[slug];
}

export function getRoleSlug(role: UserRole): PortalRoleSlug | null {
  const entry = Object.values(PORTAL_ROLE_METADATA).find((item) => item.role === role);
  return entry?.slug ?? null;
}

export const ALL_DEMO_ROLE_SUMMARIES: ReadonlyArray<{
  role: UserRole;
  titleHi: string;
  titleEn: string;
  subtitleHi: string;
  subtitleEn: string;
  loginRoute: string;
  dashboardRoute: string;
  credentialHintHi: string;
  credentialHintEn: string;
}> = [
  {
    role: USER_ROLES.CITIZEN,
    titleHi: 'नागरिक',
    titleEn: 'Citizen',
    subtitleHi: 'शिकायत पंजीकरण, ग्राम सभा सुझाव, योजनाएं व डिजिटल सूचनाएं',
    subtitleEn: 'Complaints, Gram Sabha suggestions, schemes & digital notices',
    loginRoute: ROUTES.AUTH.LOGIN,
    dashboardRoute: ROUTES.CITIZEN.ROOT,
    credentialHintHi: 'मोबाइल 9876543210 • OTP 123456',
    credentialHintEn: 'Mobile 9876543210 • OTP 123456',
  },
  {
    role: USER_ROLES.SARPANCH,
    titleHi: 'सरपंच',
    titleEn: 'Sarpanch',
    subtitleHi: 'पंचायत नेतृत्व, प्रस्ताव अनुमोदन, बजट समीक्षा व निगरानी',
    subtitleEn: 'Village leadership, approvals, budget review & grievance oversight',
    loginRoute: ROUTES.SARPANCH.ROOT,
    dashboardRoute: ROUTES.SARPANCH.DASHBOARD,
    credentialHintHi: 'कोड INV-SARPANCH-2026 • OTP 123456',
    credentialHintEn: 'Code INV-SARPANCH-2026 • OTP 123456',
  },
  ...Object.values(PORTAL_ROLE_METADATA).map((meta) => ({
    role: meta.role,
    titleHi: meta.title.hi,
    titleEn: meta.title.en,
    subtitleHi: meta.responsibility.hi,
    subtitleEn: meta.responsibility.en,
    loginRoute: meta.rootRoute,
    dashboardRoute: meta.dashboardRoute,
    credentialHintHi:
      meta.authKind === 'OFFICIAL_INVITATION'
        ? `कोड ${meta.demoInvitationCode} • OTP ${meta.demoOtp}`
        : meta.authKind === 'BUSINESS_OTP'
          ? `मोबाइल ${meta.demoMobile} • OTP ${meta.demoOtp}`
          : `ID ${meta.demoAdminId} • Passcode ${meta.demoPasscode}`,
    credentialHintEn:
      meta.authKind === 'OFFICIAL_INVITATION'
        ? `Code ${meta.demoInvitationCode} • OTP ${meta.demoOtp}`
        : meta.authKind === 'BUSINESS_OTP'
          ? `Mobile ${meta.demoMobile} • OTP ${meta.demoOtp}`
          : `ID ${meta.demoAdminId} • Passcode ${meta.demoPasscode}`,
  })),
];
