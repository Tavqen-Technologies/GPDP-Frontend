import { DEFAULT_VILLAGE } from '@/config/app.config';
import type {
  Complaint,
  DevelopmentProject,
  GramSabhaMeeting,
  LocalService,
  MockUser,
  Notice,
  Notification,
  PanchayatMember,
  Scheme,
  UserRole,
  Village,
  Ward,
} from '@/types';
import { USER_ROLES } from '@/types';

export const DEMO_VALID_OTP = '123456';
export const DEMO_EXPIRED_OTP = '000000';

export const DEMO_PHONE_PRESETS = {
  EXISTING_CITIZEN: '9876543210',
  NEW_CITIZEN: '9876543299',
  EXISTING_BUSINESS: '9876543219',
  NEW_BUSINESS: '9876543298',
} as const;

export type InvitationStatus = 'APPROVED' | 'PENDING' | 'EXPIRED' | 'DENIED';

export interface MockInvitationRecord {
  code: string;
  role: UserRole;
  userId: string;
  fullName: string;
  designation: string;
  status: InvitationStatus;
}

export const MOCK_ROLE_ACCOUNTS: Record<UserRole, MockUser> = {
  [USER_ROLES.CITIZEN]: {
    id: 'usr-demo-citizen-001',
    fullName: 'श्याम प्रसाद',
    role: USER_ROLES.CITIZEN,
    villageId: DEFAULT_VILLAGE.id,
    wardNumber: '04',
    preferredLocale: 'hi',
    isProfileComplete: true,
    maskedMobile: '******3210',
  },
  [USER_ROLES.SARPANCH]: {
    id: 'usr-demo-sarpanch-001',
    fullName: 'कमला देवी उइके',
    role: USER_ROLES.SARPANCH,
    villageId: DEFAULT_VILLAGE.id,
    wardNumber: '01',
    preferredLocale: 'hi',
    isProfileComplete: true,
    maskedMobile: '******2201',
  },
  [USER_ROLES.UP_SARPANCH]: {
    id: 'usr-demo-up-sarpanch-001',
    fullName: 'महेश वर्मा',
    role: USER_ROLES.UP_SARPANCH,
    villageId: DEFAULT_VILLAGE.id,
    wardNumber: '05',
    preferredLocale: 'hi',
    isProfileComplete: true,
    maskedMobile: '******2202',
  },
  [USER_ROLES.SACHIV]: {
    id: 'usr-demo-sachiv-001',
    fullName: 'राजेश शर्मा',
    role: USER_ROLES.SACHIV,
    villageId: DEFAULT_VILLAGE.id,
    preferredLocale: 'hi',
    isProfileComplete: true,
    maskedMobile: '******2203',
  },
  [USER_ROLES.SAHAYAK_SACHIV]: {
    id: 'usr-demo-sahayak-001',
    fullName: 'सुनीता बघेल',
    role: USER_ROLES.SAHAYAK_SACHIV,
    villageId: DEFAULT_VILLAGE.id,
    preferredLocale: 'hi',
    isProfileComplete: true,
    maskedMobile: '******2204',
  },
  [USER_ROLES.PANCH]: {
    id: 'usr-demo-panch-001',
    fullName: 'दिलीप बिसेन',
    role: USER_ROLES.PANCH,
    villageId: DEFAULT_VILLAGE.id,
    wardNumber: '07',
    preferredLocale: 'hi',
    isProfileComplete: true,
    maskedMobile: '******2205',
  },
  [USER_ROLES.KOTWAR]: {
    id: 'usr-demo-kotwar-001',
    fullName: 'श्यामलाल',
    role: USER_ROLES.KOTWAR,
    villageId: DEFAULT_VILLAGE.id,
    preferredLocale: 'hi',
    isProfileComplete: true,
    maskedMobile: '******2206',
  },
  [USER_ROLES.MATE]: {
    id: 'usr-demo-mate-001',
    fullName: 'अनीता मरकाम',
    role: USER_ROLES.MATE,
    villageId: DEFAULT_VILLAGE.id,
    wardNumber: '09',
    preferredLocale: 'hi',
    isProfileComplete: true,
    maskedMobile: '******2207',
  },
  [USER_ROLES.GRS]: {
    id: 'usr-demo-grs-001',
    fullName: 'विनोद राहंगडाले',
    role: USER_ROLES.GRS,
    villageId: DEFAULT_VILLAGE.id,
    preferredLocale: 'hi',
    isProfileComplete: true,
    maskedMobile: '******2208',
  },
  [USER_ROLES.BUSINESS_OWNER]: {
    id: 'usr-demo-business-001',
    fullName: 'संजय कृषि केंद्र',
    role: USER_ROLES.BUSINESS_OWNER,
    villageId: DEFAULT_VILLAGE.id,
    wardNumber: '03',
    preferredLocale: 'hi',
    isProfileComplete: true,
    maskedMobile: '******3219',
  },
  [USER_ROLES.TAVQEN_ADMIN]: {
    id: 'usr-demo-admin-001',
    fullName: 'TAVQEN Platform Admin',
    role: USER_ROLES.TAVQEN_ADMIN,
    villageId: DEFAULT_VILLAGE.id,
    preferredLocale: 'en',
    isProfileComplete: true,
    maskedMobile: '******0001',
  },
};

export const MOCK_INVITATIONS: readonly MockInvitationRecord[] = [
  {
    code: 'INV-SARPANCH-2026',
    role: USER_ROLES.SARPANCH,
    userId: 'usr-demo-sarpanch-001',
    fullName: 'कमला देवी उइके',
    designation: 'सरपंच — ग्राम पंचायत उमरवाड़ा',
    status: 'APPROVED',
  },
  {
    code: 'INV-SACHIV-2026',
    role: USER_ROLES.SACHIV,
    userId: 'usr-demo-sachiv-001',
    fullName: 'राजेश शर्मा',
    designation: 'ग्राम पंचायत सचिव',
    status: 'APPROVED',
  },
  {
    code: 'INV-UPSARPANCH-2026',
    role: USER_ROLES.UP_SARPANCH,
    userId: 'usr-demo-up-sarpanch-001',
    fullName: 'महेश वर्मा',
    designation: 'उप-सरपंच — ग्राम पंचायत उमरवाड़ा',
    status: 'APPROVED',
  },
  {
    code: 'INV-SAHAYAK-2026',
    role: USER_ROLES.SAHAYAK_SACHIV,
    userId: 'usr-demo-sahayak-001',
    fullName: 'सुनीता बघेल',
    designation: 'सहायक सचिव — ग्राम पंचायत उमरवाड़ा',
    status: 'APPROVED',
  },
  {
    code: 'INV-PANCH-2026',
    role: USER_ROLES.PANCH,
    userId: 'usr-demo-panch-001',
    fullName: 'दिलीप बिसेन',
    designation: 'वार्ड पंच (वार्ड 07)',
    status: 'APPROVED',
  },
  {
    code: 'INV-KOTWAR-2026',
    role: USER_ROLES.KOTWAR,
    userId: 'usr-demo-kotwar-001',
    fullName: 'श्यामलाल',
    designation: 'ग्राम कोटवार — उमरवाड़ा',
    status: 'APPROVED',
  },
  {
    code: 'INV-MATE-2026',
    role: USER_ROLES.MATE,
    userId: 'usr-demo-mate-001',
    fullName: 'अनीता मरकाम',
    designation: 'मनरेगा मेट (वार्ड 09)',
    status: 'APPROVED',
  },
  {
    code: 'INV-GRS-2026',
    role: USER_ROLES.GRS,
    userId: 'usr-demo-grs-001',
    fullName: 'विनोद राहंगडाले',
    designation: 'ग्राम रोजगार सहायक (GRS)',
    status: 'APPROVED',
  },
  {
    code: 'INV-PENDING-2026',
    role: USER_ROLES.PANCH,
    userId: 'usr-demo-panch-pending',
    fullName: 'गीता ठाकरे',
    designation: 'वार्ड पंच (सत्यापन लंबित)',
    status: 'PENDING',
  },
  {
    code: 'INV-EXPIRED-2026',
    role: USER_ROLES.SAHAYAK_SACHIV,
    userId: 'usr-demo-sahayak-exp',
    fullName: 'रवि पटले',
    designation: 'सहायक सचिव',
    status: 'EXPIRED',
  },
  {
    code: 'INV-DENIED-2026',
    role: USER_ROLES.GRS,
    userId: 'usr-demo-grs-denied',
    fullName: 'अनिल कुमार',
    designation: 'ग्राम रोजगार सहायक',
    status: 'DENIED',
  },
];

export interface MockDatabaseState {
  activeUserId: string | null;
  otpRequests: Record<
    string,
    { mobile: string; flow?: 'CITIZEN' | 'BUSINESS'; requestedAt: number }
  >;
  users: Record<string, MockUser>;
  savedNoticeIdsByUser: Record<string, string[]>;
  village: Village;
  wards: Ward[];
  members: PanchayatMember[];
  complaints: Complaint[];
  notices: Notice[];
  schemes: Scheme[];
  meetings: GramSabhaMeeting[];
  projects: DevelopmentProject[];
  services: LocalService[];
  notifications: Notification[];
}

function createInitialMockState(): MockDatabaseState {
  const users: Record<string, MockUser> = {};
  for (const account of Object.values(MOCK_ROLE_ACCOUNTS)) {
    users[account.id] = { ...account };
  }
  users['usr-demo-citizen-002'] = {
    id: 'usr-demo-citizen-002',
    fullName: 'सीता बाई',
    role: USER_ROLES.CITIZEN,
    villageId: DEFAULT_VILLAGE.id,
    wardNumber: '08',
    preferredLocale: 'hi',
    isProfileComplete: true,
    maskedMobile: '******8877',
  };

  const wards: Ward[] = Array.from({ length: 15 }, (_, index) => {
    const num = String(index + 1).padStart(2, '0');
    return {
      id: `ward-${num}`,
      wardNumber: num,
      name: { hi: `वार्ड ${num}`, en: `Ward ${num}` },
      households: 56,
      population: index === 14 ? 250 : 285,
      panchName: `पंच सदस्य ${num}`,
    };
  });

  return {
    activeUserId: MOCK_ROLE_ACCOUNTS[USER_ROLES.CITIZEN].id,
    otpRequests: {},
    users,
    savedNoticeIdsByUser: {
      'usr-demo-citizen-001': ['not-201'],
      'usr-demo-citizen-002': [],
    },
    village: {
      id: DEFAULT_VILLAGE.id,
      code: DEFAULT_VILLAGE.code,
      lgdCode: 'LGD-234501',
      name: { hi: 'ग्राम पंचायत उमरवाड़ा', en: 'Umarwada Gram Panchayat' },
      block: { hi: 'उमरवाड़ा', en: 'Umarwada' },
      district: { hi: 'बालाघाट', en: 'Balaghat' },
      state: { hi: 'मध्य प्रदेश', en: 'Madhya Pradesh' },
      totalWards: 15,
      population: 4250,
      families: 840,
      literacyRatePercent: 78.4,
      schoolsCount: 2,
      anganwadiCount: 4,
      publicFacilities: [
        {
          hi: 'ग्राम पंचायत भवन एवं डिजिटल जन सेवा कक्ष',
          en: 'Gram Panchayat Bhavan & Digital Facilitation Hall',
        },
        { hi: 'प्राथमिक स्वास्थ्य उप-केंद्र', en: 'Primary Health Sub-Center' },
        {
          hi: 'शासकीय उच्चतर माध्यमिक विद्यालय एवं 4 आंगनवाड़ी केंद्र',
          en: 'Government Higher Secondary School & 4 Anganwadi Centers',
        },
        { hi: 'सामुदायिक पेयजल ओवरहेड टैंक', en: 'Community Overhead Water Tank' },
      ],
      officeHours: '10:30 AM - 05:30 PM (Mon - Sat)',
      officeAddress: {
        hi: 'मुख्य बाजार मार्ग, ग्राम पंचायत उमरवाड़ा, बालाघाट (म.प्र.)',
        en: 'Main Market Road, Umarwada Gram Panchayat, Balaghat (MP)',
      },
      helplineNumber: '+91-0000-000100',
    },
    wards,
    members: [
      {
        id: 'mem-1',
        fullName: 'कमला देवी उइके',
        role: USER_ROLES.SARPANCH,
        designation: { hi: 'सरपंच', en: 'Sarpanch' },
        officeHours: '10:30 AM - 02:00 PM',
        publicDeskContact: '07632-000101',
        avatarInitials: 'कउ',
        responsibilities: [
          {
            hi: 'ग्राम सभा बैठकों की अध्यक्षता एवं ग्राम विकास निर्णय',
            en: 'Presiding over Gram Sabha meetings and development approvals',
          },
          {
            hi: 'सार्वजनिक शिकायत समीक्षा एवं योजना समन्वय',
            en: 'Public grievance oversight and scheme coordination',
          },
        ],
        bio: {
          hi: 'ग्राम पंचायत स्तर पर पेयजल, सड़क एवं स्वच्छता प्राथमिकताओं का नेतृत्व।',
          en: 'Leading drinking water, road, and sanitation priorities across the village.',
        },
      },
      {
        id: 'mem-2',
        fullName: 'महेश वर्मा',
        role: USER_ROLES.UP_SARPANCH,
        designation: { hi: 'उप-सरपंच', en: 'Up-Sarpanch' },
        wardNumber: '05',
        officeHours: '11:00 AM - 02:00 PM',
        publicDeskContact: '07632-000102',
        avatarInitials: 'मव',
        responsibilities: [
          {
            hi: 'विकास कार्यों एवं समितियों की निगरानी',
            en: 'Monitoring public works and village committees',
          },
        ],
        bio: {
          hi: 'ग्राम सभा समितियों एवं क्षेत्रीय समन्वय में सक्रिय भूमिका।',
          en: 'Coordinating standing committees and local civic works.',
        },
      },
      {
        id: 'mem-3',
        fullName: 'राजेश शर्मा',
        role: USER_ROLES.SACHIV,
        designation: { hi: 'ग्राम पंचायत सचिव', en: 'Gram Panchayat Sachiv' },
        officeHours: '10:30 AM - 05:00 PM',
        publicDeskContact: '07632-000103',
        avatarInitials: 'राश',
        responsibilities: [
          {
            hi: 'डिजिटल अभिलेख, ग्राम सभा कार्यवृत्त एवं प्रमाण पत्र समन्वय',
            en: 'Official records, Gram Sabha minutes, and administrative coordination',
          },
          {
            hi: 'शिकायत आवंटन एवं समाधान समयसीमा निगरानी',
            en: 'Complaint routing and resolution SLA monitoring',
          },
        ],
        bio: {
          hi: 'नागरिक सेवाओं एवं पारदर्शी पंचायत प्रशासन के प्रभारी सचिव।',
          en: 'Secretary responsible for citizen records and transparent Panchayat administration.',
        },
      },
      {
        id: 'mem-4',
        fullName: 'सुनीता बघेल',
        role: USER_ROLES.SAHAYAK_SACHIV,
        designation: { hi: 'सहायक सचिव', en: 'Sahayak Sachiv' },
        officeHours: '10:30 AM - 05:00 PM',
        publicDeskContact: '07632-000104',
        avatarInitials: 'सुब',
        responsibilities: [
          {
            hi: 'योजना आवेदन सहायता एवं फील्ड सत्यापन',
            en: 'Scheme facilitation and field verification',
          },
        ],
        bio: {
          hi: 'नागरिकों को सरकारी योजनाओं व डिजिटल सूचनाओं की सहायता प्रदान करना।',
          en: 'Supporting residents with scheme awareness and digital notices.',
        },
      },
      {
        id: 'mem-5',
        fullName: 'दिलीप बिसेन',
        role: USER_ROLES.PANCH,
        designation: { hi: 'वार्ड पंच', en: 'Ward Panch' },
        wardNumber: '04',
        officeHours: '09:30 AM - 01:00 PM',
        publicDeskContact: '07632-000105',
        avatarInitials: 'दिब',
        responsibilities: [
          {
            hi: 'वार्ड 04 स्ट्रीट लाइट, नाली एवं पेयजल समन्वय',
            en: 'Ward 04 street lights, drainage, and drinking water coordination',
          },
        ],
        bio: {
          hi: 'वार्ड 04 के निवासियों की दैनिक समस्याओं का त्वरित समन्वय।',
          en: 'Coordinating local infrastructure needs for Ward 04.',
        },
      },
      {
        id: 'mem-6',
        fullName: 'विनोद राहंगडाले',
        role: USER_ROLES.GRS,
        designation: { hi: 'ग्राम रोजगार सहायक (GRS)', en: 'Gram Rojgar Sahayak (GRS)' },
        officeHours: '10:30 AM - 04:30 PM',
        publicDeskContact: '07632-000106',
        avatarInitials: 'विरा',
        responsibilities: [
          {
            hi: 'मनरेगा एवं ग्रामीण रोजगार कार्यों की फील्ड उपस्थिति समीक्षा',
            en: 'Employment works coordination and site inspection',
          },
        ],
        bio: {
          hi: 'रोजगार एवं निर्माण परियोजनाओं का ग्राम स्तरीय समन्वय।',
          en: 'Coordinating local rural employment and civil projects.',
        },
      },
      {
        id: 'mem-7',
        fullName: 'श्यामलाल',
        role: USER_ROLES.KOTWAR,
        designation: { hi: 'कोटवार', en: 'Kotwar' },
        officeHours: '09:00 AM - 05:00 PM',
        publicDeskContact: '07632-000107',
        avatarInitials: 'श्या',
        responsibilities: [
          {
            hi: 'ग्राम सभा मुनादी, आपात सूचना एवं सामुदायिक संवाद',
            en: 'Village public announcements and community outreach',
          },
        ],
        bio: {
          hi: 'ग्राम स्तर पर महत्वपूर्ण सूचनाओं का त्वरित प्रसारण।',
          en: 'Ensuring village-wide reach for urgent announcements.',
        },
      },
    ],
    complaints: [
      {
        id: 'cmp-101',
        ticketNumber: 'CMP-2026-00101',
        citizenId: 'usr-demo-citizen-001',
        citizenName: 'श्याम प्रसाद',
        title: 'हैंडपंप एवं पेयजल पाइपलाइन रिसाव मरम्मत',
        description: 'मुख्य गली, वार्ड 04 के पास पेयजल पाइपलाइन में रिसाव के कारण पानी व्यर्थ बह रहा है।',
        category: 'WATER',
        wardNumber: '04',
        locality: 'राम मंदिर गली',
        landmark: 'प्राथमिक स्कूल के पास',
        assignedDepartment: { hi: 'पेयजल एवं स्वच्छता प्रभाग', en: 'Water Supply & Sanitation Wing' },
        status: 'IN_PROGRESS',
        priority: 'HIGH',
        createdAt: '2026-04-02T09:30:00.000Z',
        updatedAt: '2026-04-04T11:15:00.000Z',
        replies: [
          {
            id: 'rep-1',
            complaintId: 'cmp-101',
            authorId: 'usr-demo-sachiv-001',
            authorName: 'राजेश शर्मा',
            authorRole: USER_ROLES.SACHIV,
            message: 'तकनीकी मरम्मत दल को निरीक्षण हेतु भेजा गया है।',
            createdAt: '2026-04-04T11:15:00.000Z',
          },
        ],
        statusTimeline: [
          {
            status: 'SUBMITTED',
            timestamp: '2026-04-02T09:30:00.000Z',
            note: { hi: 'शिकायत दर्ज हुई', en: 'Complaint submitted' },
          },
          {
            status: 'PENDING',
            timestamp: '2026-04-02T14:00:00.000Z',
            note: { hi: 'प्राथमिक समीक्षा पूर्ण', en: 'Under initial review' },
          },
          {
            status: 'ASSIGNED',
            timestamp: '2026-04-03T10:15:00.000Z',
            note: { hi: 'जल प्रभाग को आवंटित', en: 'Assigned to water team' },
          },
          {
            status: 'IN_PROGRESS',
            timestamp: '2026-04-04T11:15:00.000Z',
            note: { hi: 'मरम्मत कार्य प्रगति पर', en: 'Repair work underway' },
          },
        ],
      },
      {
        id: 'cmp-102',
        ticketNumber: 'CMP-2026-00102',
        citizenId: 'usr-demo-citizen-001',
        citizenName: 'श्याम प्रसाद',
        title: 'बाजार चौक के पास स्ट्रीट लाइट मरम्मत',
        description: 'बाजार चौक में दो एलईडी स्ट्रीट लाइट पिछले सप्ताह से बंद थीं।',
        category: 'STREET_LIGHT',
        wardNumber: '04',
        locality: 'बाजार चौक',
        assignedDepartment: { hi: 'विद्युत एवं प्रकाश व्यवस्था', en: 'Street Lighting Wing' },
        status: 'RESOLVED',
        priority: 'MEDIUM',
        createdAt: '2026-03-20T08:00:00.000Z',
        updatedAt: '2026-03-24T16:00:00.000Z',
        resolutionNote: 'दोनों एलईडी बल्ब और टाइमर स्विच बदल दिए गए हैं।',
        resolutionEvidenceUrl: '/images/sample-work-after.svg',
        replies: [
          {
            id: 'rep-2',
            complaintId: 'cmp-102',
            authorId: 'usr-demo-sahayak-001',
            authorName: 'सुनीता बघेल',
            authorRole: USER_ROLES.SAHAYAK_SACHIV,
            message: 'लाइट बदलकर चालू कर दी गई है। कृपया पुष्टि करें।',
            createdAt: '2026-03-24T16:00:00.000Z',
          },
        ],
        statusTimeline: [
          { status: 'SUBMITTED', timestamp: '2026-03-20T08:00:00.000Z' },
          { status: 'ASSIGNED', timestamp: '2026-03-21T09:00:00.000Z' },
          { status: 'IN_PROGRESS', timestamp: '2026-03-22T11:00:00.000Z' },
          {
            status: 'RESOLVED',
            timestamp: '2026-03-24T16:00:00.000Z',
            note: { hi: 'कार्य पूर्ण एवं सत्यापित', en: 'Work completed & resolved' },
          },
        ],
      },
      {
        id: 'cmp-103',
        ticketNumber: 'CMP-2026-00103',
        citizenId: 'usr-demo-citizen-002',
        citizenName: 'सीता बाई',
        title: 'वार्ड 08 जल निकासी नाली सफाई',
        description: 'स्कूल मार्ग की नाली में कचरा जमा होने से पानी भर रहा है।',
        category: 'DRAINAGE',
        wardNumber: '08',
        assignedDepartment: { hi: 'स्वच्छता दल', en: 'Sanitation Team' },
        status: 'PENDING',
        priority: 'MEDIUM',
        createdAt: '2026-04-05T10:00:00.000Z',
        updatedAt: '2026-04-05T10:00:00.000Z',
        replies: [],
        statusTimeline: [
          { status: 'SUBMITTED', timestamp: '2026-04-05T10:00:00.000Z' },
          { status: 'PENDING', timestamp: '2026-04-05T10:05:00.000Z' },
        ],
      },
    ],
    notices: [
      {
        id: 'not-201',
        title: {
          hi: 'आगामी विशेष ग्राम सभा बैठक एवं जल संरक्षण अभियान सूचना',
          en: 'Notice for Upcoming Special Gram Sabha & Water Conservation Drive',
        },
        summary: {
          hi: 'पंचायत भवन प्रांगण में 20 अप्रैल को सुबह 11 बजे जल संरक्षण एवं स्वच्छता कार्ययोजना पर विशेष ग्राम सभा आयोजित है।',
          en: 'Special Gram Sabha on 20 April at 11 AM at Panchayat Bhavan for water conservation & sanitation planning.',
        },
        body: {
          hi: 'समस्त ग्रामवासियों को सूचित किया जाता है कि ग्राम पंचायत उमरवाड़ा भवन प्रांगण में 20 अप्रैल 2026 को सुबह 11:00 बजे विशेष ग्राम सभा आयोजित की गई है। इसमें ग्रीष्मकालीन पेयजल व्यवस्था, नाली सफाई तथा वार्षिक विकास कार्यों के प्रस्तावों पर चर्चा होगी। सभी नागरिक एवं वार्ड प्रतिनिधि समय पर उपस्थित हों।',
          en: 'All residents are informed that a Special Gram Sabha will be held on 20 April 2026 at 11:00 AM in Umarwada Gram Panchayat Bhavan Courtyard to discuss summer drinking water, drainage cleaning, and annual development proposals.',
        },
        category: 'GRAM_SABHA',
        publishedAt: '2026-04-06T08:30:00.000Z',
        isPinned: true,
        issuedBy: { hi: 'ग्राम पंचायत सचिव', en: 'Gram Panchayat Sachiv' },
        attachmentType: 'PDF',
        attachmentUrl: '/documents/sample-notice.pdf',
        attachmentName: 'gram-sabha-notice-april-2026.pdf',
      },
      {
        id: 'not-202',
        title: {
          hi: 'खरीफ बीज वितरण एवं मृदा स्वास्थ्य परीक्षण शिविर',
          en: 'Kharif Seed Distribution & Soil Health Testing Camp',
        },
        summary: {
          hi: 'किसानों से अनुरोध है कि कृषि उपज मंडी प्रांगण शिविर में अपनी मिट्टी का नमूना जांच हेतु लाएं।',
          en: 'Farmers are invited to bring soil samples to the agriculture camp for health card testing.',
        },
        body: {
          hi: 'कृषि विस्तार विभाग एवं ग्राम पंचायत के संयुक्त तत्वावधान में आगामी सप्ताह मृदा परीक्षण एवं प्रमाणित बीज सलाह शिविर आयोजित किया जा रहा है।',
          en: 'A joint Soil Health Testing & Certified Seed Advisory camp will be hosted by the Agriculture Extension Desk next week.',
        },
        category: 'AGRICULTURE',
        publishedAt: '2026-04-03T10:00:00.000Z',
        isPinned: false,
        issuedBy: { hi: 'कृषि समन्वय डेस्क', en: 'Agriculture Coordination Desk' },
        attachmentType: 'IMAGE',
        attachmentUrl: '/images/sample-notice-banner.svg',
        attachmentName: 'soil-camp-banner.svg',
      },
      {
        id: 'not-203',
        title: {
          hi: 'ग्रीष्मकालीन पेयजल टैंकर एवं हैंडपंप रखरखाव समय-सारणी',
          en: 'Summer Water Supply & Handpump Maintenance Schedule',
        },
        summary: {
          hi: 'वार्ड 01 से 15 तक साप्ताहिक जल आपूर्ति एवं क्लोरीनीकरण कार्यक्रम जारी किया गया है।',
          en: 'Weekly water supply and chlorination schedule published for Wards 01 to 15.',
        },
        body: {
          hi: 'प्रत्येक सोमवार एवं गुरुवार को ओवरहेड टैंक से प्रातः 6:30 बजे से 8:30 बजे तक जल प्रदाय किया जाएगा। हैंडपंप खराब होने पर नागरिक शिकायत पोर्टल पर दर्ज करें।',
          en: 'Overhead tank supply runs from 6:30 AM to 8:30 AM. Citizens can report faulty handpumps via the Complaint portal.',
        },
        category: 'WATER_SUPPLY',
        publishedAt: '2026-04-01T09:00:00.000Z',
        isPinned: false,
        issuedBy: { hi: 'पेयजल समिति', en: 'Drinking Water Committee' },
        attachmentType: 'NONE',
      },
      {
        id: 'not-204',
        title: {
          hi: 'विद्यालय नामांकन एवं छात्रवृत्ति मार्गदर्शन सप्ताह',
          en: 'School Enrollment & Scholarship Guidance Week',
        },
        summary: {
          hi: 'शासकीय विद्यालय में नवीन प्रवेश एवं छात्रवृत्ति फॉर्म सहायता शिविर।',
          en: 'New admissions and scholarship form guidance desk at Government School.',
        },
        body: {
          hi: 'अभिभावकों से अनुरोध है कि पात्र विद्यार्थियों के विद्यालय प्रवेश हेतु पंचायत शिक्षा समिति से संपर्क करें।',
          en: 'Parents are invited to connect with the Village Education Committee for student enrollment guidance.',
        },
        category: 'EDUCATION',
        publishedAt: '2026-03-28T11:00:00.000Z',
        isPinned: false,
        issuedBy: { hi: 'ग्राम शिक्षा समिति', en: 'Village Education Committee' },
        attachmentType: 'PDF',
        attachmentUrl: '/documents/sample-notice.pdf',
        attachmentName: 'education-guidance-2026.pdf',
      },
    ],
    schemes: [
      {
        id: 'sch-301',
        title: {
          hi: 'किसान सम्मान कृषि आदान सहायता',
          en: 'Farmer Input Assistance Scheme',
        },
        summary: {
          hi: 'छोटे एवं सीमांत किसानों को बीज व खाद क्रय हेतु वार्षिक सहायता जानकारी।',
          en: 'Annual seasonal agricultural input assistance summary for small and marginal farmers.',
        },
        department: { hi: 'कृषि एवं किसान कल्याण विभाग', en: 'Agriculture & Farmers Welfare Dept' },
        category: 'FARMER',
        benefitSummary: {
          hi: '₹6,000 वार्षिक तीन किश्तों में',
          en: 'INR 6,000/year in 3 installments',
        },
        benefits: [
          {
            hi: 'कृषि आदान सामग्री खरीदने के लिए सीधी सहायता',
            en: 'Direct support towards seeds and inputs',
          },
          { hi: 'मृदा परीक्षण एवं कृषि सलाह प्राथमिकता', en: 'Priority access to soil testing camps' },
        ],
        eligibility: {
          hi: '2 हेक्टेयर तक कृषि भूमि वाले स्थानीय किसान परिवार',
          en: 'Local farming households cultivating up to 2 hectares',
        },
        eligibilityConditions: [
          {
            hi: 'ग्राम पंचायत क्षेत्र का स्थायी निवासी होना आवश्यक',
            en: 'Permanent resident of the Gram Panchayat area',
          },
          { hi: 'कृषि भूमि अभिलेख सत्यापित होना चाहिए', en: 'Verified land cultivation record' },
        ],
        requiredDocuments: [
          { hi: 'भूमि अभिलेख (खसरा/खतौनी छायाप्रति)', en: 'Land holding record copy' },
          { hi: 'निवासी प्रमाण एवं मोबाइल नंबर', en: 'Residence proof & active mobile number' },
        ],
        applicationProcess: [
          {
            hi: 'आधिकारिक पोर्टल अथवा ग्राम सहायक सचिव से प्रारंभिक मार्गदर्शन प्राप्त करें।',
            en: 'Review guidelines on the official portal or consult Sahayak Sachiv.',
          },
          {
            hi: 'निर्धारित दस्तावेजों के साथ आवेदन सत्यापित कराएं।',
            en: 'Complete document verification at authorized facilitation desk.',
          },
        ],
        deadline: '2026-06-30',
        officialUrl: 'https://www.india.gov.in',
        sourceLabel: { hi: 'आधिकारिक पोर्टल संदर्भ', en: 'Official Portal Reference' },
        isDemoEntry: true,
        status: 'ACTIVE',
      },
      {
        id: 'sch-302',
        title: {
          hi: 'ग्रामीण पक्का आवास सहायता योजना',
          en: 'Rural Housing Assistance Scheme',
        },
        summary: {
          hi: 'पात्र ग्रामीण परिवारों को सुरक्षित एवं पक्के आवास निर्माण हेतु चरणबद्ध सहायता।',
          en: 'Phased financial support for pucca housing for eligible rural families.',
        },
        department: { hi: 'ग्रामीण विकास विभाग', en: 'Rural Development Department' },
        category: 'HOUSING',
        benefitSummary: {
          hi: '₹1,20,000 तक निर्माण सहायता',
          en: 'Up to INR 1,20,000 housing grant',
        },
        benefits: [
          {
            hi: 'आवास निर्माण हेतु तीन चरणों में सहायता राशि',
            en: 'Milestone-based housing construction support',
          },
        ],
        eligibility: {
          hi: 'कच्चे आवास में निवासरत सर्वेक्षण सूची पात्र परिवार',
          en: 'Households listed under eligible housing survey without pucca dwelling',
        },
        eligibilityConditions: [
          {
            hi: 'परिवार के पास पहले से पक्का आवास न हो',
            en: 'Household should not already own a pucca house',
          },
        ],
        requiredDocuments: [
          { hi: 'समग्र / परिवार आईडी एवं निवास प्रमाण', en: 'Family ID & residence verification' },
        ],
        applicationProcess: [
          {
            hi: 'ग्राम सभा अनुमोदन एवं आधिकारिक आवास पोर्टल के माध्यम से आवेदन।',
            en: 'Gram Sabha validation and official housing portal submission.',
          },
        ],
        deadline: '2026-07-15',
        officialUrl: 'https://www.india.gov.in',
        sourceLabel: { hi: 'ग्रामीण विकास संदर्भ', en: 'Rural Development Reference' },
        isDemoEntry: true,
        status: 'ACTIVE',
      },
      {
        id: 'sch-303',
        title: {
          hi: 'सामाजिक सुरक्षा वृद्धावस्था पेंशन',
          en: 'Social Security Old-Age Pension',
        },
        summary: {
          hi: '60 वर्ष से अधिक आयु के वरिष्ठ नागरिकों को मासिक आर्थिक सहायता।',
          en: 'Monthly pension support for senior citizens aged 60 years and above.',
        },
        department: { hi: 'सामाजिक न्याय एवं अधिकारिता विभाग', en: 'Social Justice Department' },
        category: 'PENSION',
        benefitSummary: {
          hi: '₹600 प्रतिमाह पेंशन',
          en: 'INR 600/month pension',
        },
        benefits: [{ hi: 'मासिक नियमित पेंशन भुगतान', en: 'Monthly regular pension support' }],
        eligibility: {
          hi: '60 वर्ष या अधिक आयु के पात्र वरिष्ठ नागरिक',
          en: 'Eligible senior citizens aged 60+ years',
        },
        eligibilityConditions: [
          { hi: 'आयु 60 वर्ष या उससे अधिक', en: 'Applicant age 60 years or above' },
        ],
        requiredDocuments: [
          { hi: 'आयु प्रमाण पत्र एवं निवास प्रमाण', en: 'Age proof & residence proof' },
        ],
        applicationProcess: [
          {
            hi: 'पंचायत सचिव या लोक सेवा केंद्र से आवेदन प्रस्तुत करें।',
            en: 'Apply through Gram Panchayat desk or Lok Seva Kendra.',
          },
        ],
        officialUrl: 'https://www.india.gov.in',
        sourceLabel: { hi: 'सामाजिक न्याय संदर्भ', en: 'Social Justice Reference' },
        isDemoEntry: true,
        status: 'ACTIVE',
      },
      {
        id: 'sch-304',
        title: {
          hi: 'ग्रामीण छात्रा छात्रवृत्ति प्रोत्साहन',
          en: 'Rural Student Scholarship Support',
        },
        summary: {
          hi: 'माध्यमिक एवं उच्च शिक्षा अध्ययनरत विद्यार्थियों के लिए पुस्तक एवं शिक्षण सहायता।',
          en: 'Annual book and tuition stipend for eligible rural students.',
        },
        department: { hi: 'स्कूल शिक्षा विभाग', en: 'School Education Department' },
        category: 'STUDENT',
        benefitSummary: {
          hi: '₹2,500 वार्षिक शैक्षणिक सहायता',
          en: 'INR 2,500 annual study support',
        },
        benefits: [
          { hi: 'पाठ्यपुस्तक एवं परीक्षा शुल्क सहायता', en: 'Textbooks & examination fee support' },
        ],
        eligibility: {
          hi: 'कक्षा 6 से 12 में नियमित अध्ययनरत ग्रामीण विद्यार्थी',
          en: 'Regular students enrolled in Classes 6 to 12',
        },
        eligibilityConditions: [
          { hi: 'नियमित विद्यालय उपस्थिति कम से कम 75%', en: 'Minimum 75% school attendance' },
        ],
        requiredDocuments: [
          { hi: 'विद्यालय बोनाफाइड प्रमाण पत्र', en: 'School bonafide enrollment certificate' },
        ],
        applicationProcess: [
          {
            hi: 'विद्यालय प्राचार्य एवं छात्रवृत्ति पोर्टल के माध्यम से सत्यापन।',
            en: 'Verify via School Principal & scholarship portal.',
          },
        ],
        deadline: '2026-08-31',
        officialUrl: 'https://www.india.gov.in',
        sourceLabel: { hi: 'शिक्षा विभाग संदर्भ', en: 'Education Dept Reference' },
        isDemoEntry: true,
        status: 'ACTIVE',
      },
      {
        id: 'sch-305',
        title: {
          hi: 'महिला स्व-सहायता समूह आजीविका सहायता',
          en: 'Women Self-Help Group Livelihood Grant',
        },
        summary: {
          hi: 'ग्रामीण महिलाओं के स्व-सहायता समूहों को सूक्ष्म उद्यम प्रारंभ करने हेतु सहायता।',
          en: 'Seed fund & training support for village women self-help groups.',
        },
        department: { hi: 'महिला एवं बाल विकास / आजीविका मिशन', en: 'Women & Livelihood Mission' },
        category: 'WOMEN',
        benefitSummary: {
          hi: '₹15,000 तक समूह परिक्रमण निधि',
          en: 'Up to INR 15,000 revolving fund',
        },
        benefits: [
          {
            hi: 'कौशल प्रशिक्षण एवं उत्पाद विपणन सहायता',
            en: 'Skill training & local market linkage support',
          },
        ],
        eligibility: {
          hi: 'पंजीकृत ग्राम महिला स्व-सहायता समूह सदस्य',
          en: 'Registered village women SHG members',
        },
        eligibilityConditions: [
          {
            hi: 'सक्रिय महिला स्व-सहायता समूह की सदस्यता',
            en: 'Active SHG membership in village cluster',
          },
        ],
        requiredDocuments: [
          { hi: 'समूह पंजीयन प्रस्ताव छायाप्रति', en: 'SHG resolution & registration copy' },
        ],
        applicationProcess: [
          {
            hi: 'आजीविका मिशन क्लस्टर समन्वयक के माध्यम से प्रस्ताव जमा करें।',
            en: 'Submit group proposal through Livelihood Mission cluster.',
          },
        ],
        officialUrl: 'https://www.india.gov.in',
        sourceLabel: { hi: 'आजीविका संदर्भ', en: 'Livelihood Reference' },
        isDemoEntry: true,
        status: 'ACTIVE',
      },
    ],
    meetings: [
      {
        id: 'mtg-401',
        title: {
          hi: 'त्रैमासिक ग्राम सभा बैठक — अप्रैल 2026',
          en: 'Quarterly Gram Sabha Meeting — April 2026',
        },
        agenda: {
          hi: '1. पेयजल आपूर्ति समीक्षा, 2. मनरेगा वार्षिक कार्ययोजना, 3. स्ट्रीट लाइट विस्तार, 4. नाली स्वच्छता अभियान।',
          en: '1. Drinking water review, 2. Annual works plan, 3. Street light expansion, 4. Drain cleaning drive.',
        },
        agendaItems: [
          {
            hi: 'ग्रीष्मकालीन पेयजल टैंकर एवं हैंडपंप मरम्मत समीक्षा',
            en: 'Summer drinking water & handpump repair review',
          },
          {
            hi: 'वार्ड 04 और 09 में नवीन स्ट्रीट लाइट स्थापना स्वीकृति',
            en: 'New street lights installation approval for Wards 04 & 09',
          },
          {
            hi: 'नागरिकों से प्राप्त सुझावों पर खुले सत्र में निर्णय',
            en: 'Open-house review of citizen-submitted suggestions',
          },
        ],
        scheduledAt: '2026-04-20T11:00:00.000Z',
        venue: { hi: 'ग्राम पंचायत भवन प्रांगण', en: 'Gram Panchayat Bhavan Courtyard' },
        status: 'UPCOMING',
        documents: [
          {
            id: 'doc-401-a',
            title: { hi: 'ग्राम सभा एजेंडा प्रपत्र (PDF)', en: 'Gram Sabha Agenda Notice (PDF)' },
            url: '/documents/sample-notice.pdf',
          },
        ],
        suggestions: [
          {
            id: 'sug-1',
            referenceId: 'GS-SUG-2026-001',
            meetingId: 'mtg-401',
            authorId: 'usr-demo-citizen-001',
            authorName: 'श्याम प्रसाद',
            topic: 'सौर ऊर्जा स्ट्रीट लाइट',
            wardNumber: '04',
            suggestion: 'प्राथमिक विद्यालय के बाहर सौर ऊर्जा प्रकाश व्यवस्था लगाई जाए।',
            createdAt: '2026-04-06T12:00:00.000Z',
          },
        ],
      },
      {
        id: 'mtg-400',
        title: {
          hi: 'गणतंत्र दिवस विशेष ग्राम सभा — जनवरी 2026',
          en: 'Republic Day Special Gram Sabha — January 2026',
        },
        agenda: {
          hi: 'वार्षिक विकास कार्य समीक्षा, स्ट्रीट लाइट और सामुदायिक भवन सौर पैनल अनुमोदन।',
          en: 'Annual works review, street lights & community hall solar panel approval.',
        },
        agendaItems: [
          {
            hi: 'सामुदायिक भवन सौर पैनल स्थापना प्रस्ताव पारित',
            en: 'Community Hall solar panel proposal approved',
          },
          {
            hi: 'वार्ड 04 सीसी रोड निर्माण कार्य प्रगति समीक्षा',
            en: 'Ward 04 CC road construction review',
          },
        ],
        scheduledAt: '2026-01-26T10:30:00.000Z',
        venue: { hi: 'ग्राम पंचायत भवन प्रांगण', en: 'Gram Panchayat Bhavan Courtyard' },
        status: 'COMPLETED',
        documents: [
          {
            id: 'doc-400-m',
            title: { hi: 'ग्राम सभा कार्यवृत्त (जनवरी 2026)', en: 'Gram Sabha Minutes (Jan 2026)' },
            url: '/documents/sample-gram-sabha-minutes.pdf',
          },
        ],
        minutesSummary: {
          hi: 'बैठक में सर्वसम्मति से सामुदायिक भवन पर सौर ऊर्जा पैनल और वार्ड 04 सीसी रोड कार्य को स्वीकृति दी गई।',
          en: 'Unanimously approved solar panel installation on Community Hall and Ward 04 CC road works.',
        },
        minutesUrl: '/documents/sample-gram-sabha-minutes.pdf',
        decisions: [
          {
            id: 'dec-1',
            summary: {
              hi: 'सामुदायिक भवन पर 5KW सौर ऊर्जा पैनल स्थापना पूर्ण की जाए।',
              en: 'Complete 5KW solar panel installation at Community Hall.',
            },
            owner: { hi: 'ग्राम पंचायत सचिव एवं GRS', en: 'Panchayat Sachiv & GRS' },
            status: 'COMPLETED',
          },
          {
            id: 'dec-2',
            summary: {
              hi: 'वार्ड 04 मुख्य मार्ग सीसी रोड व साइड नाली निर्माण।',
              en: 'Ward 04 CC road & side drain construction.',
            },
            owner: { hi: 'विकास निर्माण समिति', en: 'Works Construction Committee' },
            status: 'IN_PROGRESS',
          },
        ],
        suggestions: [],
      },
    ],
    projects: [
      {
        id: 'prj-501',
        title: {
          hi: 'वार्ड 04 सीसी रोड एवं नाली निर्माण',
          en: 'Ward 04 CC Road & Drain Construction',
        },
        category: 'ROAD',
        location: {
          hi: 'राम मंदिर गली से मुख्य बाजार मार्ग',
          en: 'Ram Mandir Lane to Main Market Road',
        },
        wardNumber: '04',
        department: { hi: 'पंचायत निर्माण विभाग', en: 'Panchayat Engineering Wing' },
        budgetInr: 450000,
        spentInr: 295000,
        progressPercent: 68,
        status: 'ONGOING',
        startDate: '2026-01-15',
        expectedCompletionDate: '2026-05-30',
        updatedAt: '2026-04-04',
        beforeImageUrl: '/images/sample-work-before.svg',
        afterImageUrl: '/images/sample-work-after.svg',
        documents: [
          {
            id: 'pdoc-1',
            title: {
              hi: 'कार्य स्वीकृति एवं व्यय विवरण (PDF)',
              en: 'Work Approval & Expenditure Brief (PDF)',
            },
            url: '/documents/sample-project-brief.pdf',
          },
        ],
        milestones: [
          {
            id: 'ms-1',
            title: { hi: 'तकनीकी स्वीकृति एवं सर्वेक्षण', en: 'Technical sanction & survey' },
            status: 'COMPLETED',
            date: '2026-01-18',
          },
          {
            id: 'ms-2',
            title: { hi: 'साइड नाली खुदाई एवं आधार निर्माण', en: 'Drain excavation & base bed' },
            status: 'COMPLETED',
            date: '2026-02-25',
          },
          {
            id: 'ms-3',
            title: { hi: 'कंक्रीट रोड ढलाई कार्य', en: 'Concrete road surfacing' },
            status: 'IN_PROGRESS',
            date: '2026-04-04',
          },
          {
            id: 'ms-4',
            title: {
              hi: 'अंतिम गुणवत्ता सत्यापन एवं उपयोग प्रमाणपत्र',
              en: 'Final quality inspection & completion sign-off',
            },
            status: 'UPCOMING',
            date: '2026-05-30',
          },
        ],
      },
      {
        id: 'prj-502',
        title: {
          hi: 'सामुदायिक भवन सौर पैनल स्थापना',
          en: 'Community Hall Solar Panel Installation',
        },
        category: 'SOLAR',
        location: { hi: 'ग्राम पंचायत सामुदायिक भवन', en: 'Gram Panchayat Community Hall' },
        wardNumber: '01',
        department: { hi: 'नवीन एवं नवीकरणीय ऊर्जा प्रभाग', en: 'Renewable Energy Wing' },
        budgetInr: 220000,
        spentInr: 220000,
        progressPercent: 100,
        status: 'COMPLETED',
        startDate: '2025-11-01',
        expectedCompletionDate: '2026-02-15',
        updatedAt: '2026-02-15',
        beforeImageUrl: '/images/sample-work-before.svg',
        afterImageUrl: '/images/sample-work-after.svg',
        documents: [
          {
            id: 'pdoc-2',
            title: { hi: 'सौर ऊर्जा कार्य पूर्णता प्रतिवेदन', en: 'Solar Completion Summary (PDF)' },
            url: '/documents/sample-project-brief.pdf',
          },
        ],
        milestones: [
          {
            id: 'ms-5',
            title: { hi: 'सौर पैनल आपूर्ति', en: 'Solar array procurement' },
            status: 'COMPLETED',
            date: '2025-12-10',
          },
          {
            id: 'ms-6',
            title: { hi: 'स्थापना एवं चालू परीक्षण', en: 'Commissioning & testing' },
            status: 'COMPLETED',
            date: '2026-02-15',
          },
        ],
      },
      {
        id: 'prj-503',
        title: {
          hi: 'वार्ड 09 अतिरिक्त पेयजल टंकी विस्तार',
          en: 'Ward 09 Supplementary Water Tank Extension',
        },
        category: 'WATER',
        location: { hi: 'स्कूल पारा, वार्ड 09', en: 'School Para, Ward 09' },
        wardNumber: '09',
        department: { hi: 'नल-जल योजना प्रभाग', en: 'Rural Water Supply Wing' },
        budgetInr: 310000,
        spentInr: 0,
        progressPercent: 0,
        status: 'PLANNED',
        startDate: '2026-05-01',
        expectedCompletionDate: '2026-08-15',
        updatedAt: '2026-04-01',
        milestones: [
          {
            id: 'ms-7',
            title: { hi: 'ग्राम सभा प्रस्ताव स्वीकृत', en: 'Gram Sabha resolution approved' },
            status: 'COMPLETED',
            date: '2026-03-15',
          },
          {
            id: 'ms-8',
            title: { hi: 'कार्य आदेश एवं निर्माण प्रारंभ', en: 'Work order & mobilization' },
            status: 'UPCOMING',
            date: '2026-05-01',
          },
        ],
      },
    ],
    services: [
      {
        id: 'srv-601',
        businessName: 'रवि इलेक्ट्रिकल एवं मोटर रिपेयर',
        ownerName: 'रवि बंसोड़',
        ownerUserId: 'usr-demo-biz-001',
        category: 'ELECTRICIAN',
        wardNumber: '04',
        area: { hi: 'मुख्य बाजार एवं वार्ड 01-08', en: 'Main Market & Wards 01-08' },
        businessHours: '09:00 AM - 07:00 PM',
        isAvailable: true,
        publicAddress: {
          hi: 'दुकान क्र. 04, पंचायत रोड, उमरवाड़ा',
          en: 'Shop 04, Panchayat Road, Umarwada',
        },
        publicContact: '07632-000201',
        maskedPhone: '******0201',
        description: {
          hi: 'घरेलू वायरिंग, सबमर्सिबल पंप और इन्वर्टर मरम्मत सेवा।',
          en: 'Home wiring, submersible pump, and inverter repair service.',
        },
        verificationStatus: 'VERIFIED',
      },
      {
        id: 'srv-602',
        businessName: 'नर्मदा प्लंबिंग एवं नल फिटिंग सेवा',
        ownerName: 'गोपाल ठाकुर',
        ownerUserId: 'usr-demo-biz-002',
        category: 'PLUMBER',
        wardNumber: '02',
        area: { hi: 'संपूर्ण ग्राम पंचायत क्षेत्र', en: 'Entire Gram Panchayat Area' },
        businessHours: '08:30 AM - 06:30 PM',
        isAvailable: true,
        publicAddress: { hi: 'बस स्टैंड के पास, वार्ड 02', en: 'Near Bus Stand, Ward 02' },
        publicContact: '07632-000202',
        maskedPhone: '******0202',
        description: {
          hi: 'पाइपलाइन फिटिंग, पानी टंकी कनेक्शन एवं नल सुधार कार्य।',
          en: 'Pipeline fitting, water tank connection, and tap repair services.',
        },
        verificationStatus: 'VERIFIED',
      },
      {
        id: 'srv-603',
        businessName: 'संजय कृषि एवं बीज केंद्र',
        ownerName: 'संजय पटले',
        ownerUserId: 'usr-demo-biz-003',
        category: 'AGRI_SERVICES',
        wardNumber: '03',
        area: { hi: 'समस्त कृषि क्षेत्र', en: 'All Farming Wards' },
        businessHours: '09:00 AM - 07:30 PM',
        isAvailable: true,
        publicAddress: { hi: 'मंडी चौराहा, वार्ड 03', en: 'Mandi Chowk, Ward 03' },
        publicContact: '07632-000203',
        maskedPhone: '******0203',
        description: {
          hi: 'प्रमाणित बीज, जैविक खाद एवं फसल सुरक्षा सलाह।',
          en: 'Certified seeds, organic fertilizers, and crop protection support.',
        },
        verificationStatus: 'VERIFIED',
      },
      {
        id: 'srv-604',
        businessName: 'जन-हित मेडिकल स्टोर',
        ownerName: 'अनीता देशमुख',
        ownerUserId: 'usr-demo-biz-004',
        category: 'MEDICAL',
        wardNumber: '01',
        area: { hi: 'मुख्य बाजार क्षेत्र', en: 'Main Market Zone' },
        businessHours: '08:00 AM - 09:00 PM',
        isAvailable: true,
        publicAddress: {
          hi: 'उप-स्वास्थ्य केंद्र के सामने, वार्ड 01',
          en: 'Opposite Health Sub-Center, Ward 01',
        },
        publicContact: '07632-000204',
        maskedPhone: '******0204',
        description: {
          hi: 'जेनेरिक दवाइयां एवं प्राथमिक चिकित्सा सामग्री उपलब्ध।',
          en: 'Generic medicines and basic first-aid supplies.',
        },
        verificationStatus: 'VERIFIED',
      },
      {
        id: 'srv-605',
        businessName: 'किसान ट्रैक्टर एवं थ्रेशर सेवा',
        ownerName: 'हेमंत चौधरी',
        ownerUserId: 'usr-demo-biz-005',
        category: 'TRACTOR',
        wardNumber: '07',
        area: { hi: 'वार्ड 05-15 कृषि भूमि', en: 'Wards 05-15 Agricultural Zone' },
        businessHours: '06:00 AM - 06:00 PM',
        isAvailable: false,
        publicAddress: { hi: 'खेती मार्ग, वार्ड 07', en: 'Farm Road, Ward 07' },
        publicContact: '07632-000205',
        maskedPhone: '******0205',
        description: {
          hi: 'जुताई, बुवाई और कटाई कार्य हेतु ट्रैक्टर सेवा।',
          en: 'Tractor rental for tilling, sowing, and seasonal farm work.',
        },
        verificationStatus: 'PENDING_VERIFICATION',
      },
    ],
    notifications: [
      {
        id: 'ntf-701',
        userId: 'usr-demo-citizen-001',
        title: {
          hi: 'शिकायत CMP-2026-00101 अद्यतन',
          en: 'Complaint CMP-2026-00101 Updated',
        },
        message: {
          hi: 'आपकी पेयजल पाइपलाइन शिकायत पर सचिव द्वारा टिप्पणी जोड़ी गई है।',
          en: 'A reply has been added by Sachiv to your water pipeline complaint.',
        },
        category: 'COMPLAINT',
        isRead: false,
        createdAt: '2026-04-04T11:20:00.000Z',
        targetRoute: '/complaints/cmp-101',
      },
      {
        id: 'ntf-702',
        userId: 'usr-demo-citizen-001',
        title: {
          hi: 'आगामी विशेष ग्राम सभा बैठक',
          en: 'Upcoming Special Gram Sabha Meeting',
        },
        message: {
          hi: '20 अप्रैल को पंचायत भवन में ग्राम सभा आयोजित की जाएगी।',
          en: 'Gram Sabha meeting will be held on 20 April at Panchayat Bhavan.',
        },
        category: 'MEETING',
        isRead: false,
        createdAt: '2026-04-06T09:00:00.000Z',
        targetRoute: '/gram-sabha/mtg-401',
      },
      {
        id: 'ntf-703',
        userId: 'usr-demo-citizen-001',
        title: {
          hi: 'नई डिजिटल सूचना प्रकाशित',
          en: 'New Digital Notice Published',
        },
        message: {
          hi: 'ग्रीष्मकालीन पेयजल टैंकर एवं हैंडपंप समय-सारणी देखें।',
          en: 'View the summer water supply and handpump maintenance schedule.',
        },
        category: 'NOTICE',
        isRead: true,
        createdAt: '2026-04-01T10:00:00.000Z',
        targetRoute: '/notices/not-203',
      },
      {
        id: 'ntf-704',
        userId: 'usr-demo-citizen-002',
        title: {
          hi: 'शिकायत पंजीकृत',
          en: 'Complaint Registered',
        },
        message: {
          hi: 'आपकी शिकायत CMP-2026-00103 दर्ज कर ली गई है।',
          en: 'Your complaint CMP-2026-00103 has been registered.',
        },
        category: 'COMPLAINT',
        isRead: false,
        createdAt: '2026-04-05T10:05:00.000Z',
        targetRoute: '/complaints/cmp-103',
      },
    ],
  };
}

let currentDb: MockDatabaseState = createInitialMockState();

export function getMockDb(): MockDatabaseState {
  return currentDb;
}

export function resetMockDb(): MockDatabaseState {
  currentDb = createInitialMockState();
  return currentDb;
}

export function resolveRequestUser(request: Request): MockUser | null {
  const headerUserId = request.headers.get('x-mock-user-id')?.trim();
  if (headerUserId === 'anonymous') {
    return null;
  }
  const targetId = headerUserId || currentDb.activeUserId;
  if (!targetId) {
    return null;
  }
  return currentDb.users[targetId] ?? null;
}
