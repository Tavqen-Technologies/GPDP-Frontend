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
    fullName: 'रामेश्वर प्रसाद (डेमो)',
    role: USER_ROLES.CITIZEN,
    villageId: DEFAULT_VILLAGE.id,
    wardNumber: '04',
    preferredLocale: 'hi',
    isProfileComplete: true,
    maskedMobile: '******3210',
  },
  [USER_ROLES.SARPANCH]: {
    id: 'usr-demo-sarpanch-001',
    fullName: 'कमला देवी उइके (डेमो सरपंच)',
    role: USER_ROLES.SARPANCH,
    villageId: DEFAULT_VILLAGE.id,
    wardNumber: '01',
    preferredLocale: 'hi',
    isProfileComplete: true,
    maskedMobile: '******2201',
  },
  [USER_ROLES.UP_SARPANCH]: {
    id: 'usr-demo-up-sarpanch-001',
    fullName: 'महेश वर्मा (डेमो उप-सरपंच)',
    role: USER_ROLES.UP_SARPANCH,
    villageId: DEFAULT_VILLAGE.id,
    wardNumber: '05',
    preferredLocale: 'hi',
    isProfileComplete: true,
    maskedMobile: '******2202',
  },
  [USER_ROLES.SACHIV]: {
    id: 'usr-demo-sachiv-001',
    fullName: 'राजेश शर्मा (डेमो सचिव)',
    role: USER_ROLES.SACHIV,
    villageId: DEFAULT_VILLAGE.id,
    preferredLocale: 'hi',
    isProfileComplete: true,
    maskedMobile: '******2203',
  },
  [USER_ROLES.SAHAYAK_SACHIV]: {
    id: 'usr-demo-sahayak-001',
    fullName: 'सुनीता बघेल (डेमो सहायक सचिव)',
    role: USER_ROLES.SAHAYAK_SACHIV,
    villageId: DEFAULT_VILLAGE.id,
    preferredLocale: 'hi',
    isProfileComplete: true,
    maskedMobile: '******2204',
  },
  [USER_ROLES.PANCH]: {
    id: 'usr-demo-panch-001',
    fullName: 'दिलीप बिसेन (डेमो पंच)',
    role: USER_ROLES.PANCH,
    villageId: DEFAULT_VILLAGE.id,
    wardNumber: '07',
    preferredLocale: 'hi',
    isProfileComplete: true,
    maskedMobile: '******2205',
  },
  [USER_ROLES.KOTWAR]: {
    id: 'usr-demo-kotwar-001',
    fullName: 'श्यामलाल (डेमो कोटवार)',
    role: USER_ROLES.KOTWAR,
    villageId: DEFAULT_VILLAGE.id,
    preferredLocale: 'hi',
    isProfileComplete: true,
    maskedMobile: '******2206',
  },
  [USER_ROLES.MATE]: {
    id: 'usr-demo-mate-001',
    fullName: 'अनीता मरकाम (डेमो मेट)',
    role: USER_ROLES.MATE,
    villageId: DEFAULT_VILLAGE.id,
    wardNumber: '09',
    preferredLocale: 'hi',
    isProfileComplete: true,
    maskedMobile: '******2207',
  },
  [USER_ROLES.GRS]: {
    id: 'usr-demo-grs-001',
    fullName: 'विनोद राहंगडाले (डेमो जीआरएस)',
    role: USER_ROLES.GRS,
    villageId: DEFAULT_VILLAGE.id,
    preferredLocale: 'hi',
    isProfileComplete: true,
    maskedMobile: '******2208',
  },
  [USER_ROLES.BUSINESS_OWNER]: {
    id: 'usr-demo-business-001',
    fullName: 'संजय कृषि केंद्र (डेमो)',
    role: USER_ROLES.BUSINESS_OWNER,
    villageId: DEFAULT_VILLAGE.id,
    wardNumber: '03',
    preferredLocale: 'hi',
    isProfileComplete: true,
    maskedMobile: '******3219',
  },
  [USER_ROLES.TAVQEN_ADMIN]: {
    id: 'usr-demo-admin-001',
    fullName: 'TAVQEN Platform Admin (Demo)',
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
    fullName: 'कमला देवी उइके (डेमो सरपंच)',
    designation: 'सरपंच — डेमो ग्राम पंचायत',
    status: 'APPROVED',
  },
  {
    code: 'INV-SACHIV-2026',
    role: USER_ROLES.SACHIV,
    userId: 'usr-demo-sachiv-001',
    fullName: 'राजेश शर्मा (डेमो सचिव)',
    designation: 'ग्राम पंचायत सचिव',
    status: 'APPROVED',
  },
  {
    code: 'INV-PENDING-2026',
    role: USER_ROLES.PANCH,
    userId: 'usr-demo-panch-pending',
    fullName: 'गीता ठाकरे (डेमो)',
    designation: 'वार्ड पंच (सत्यापन लंबित)',
    status: 'PENDING',
  },
  {
    code: 'INV-EXPIRED-2026',
    role: USER_ROLES.SAHAYAK_SACHIV,
    userId: 'usr-demo-sahayak-exp',
    fullName: 'रवि पटले (डेमो)',
    designation: 'सहायक सचिव',
    status: 'EXPIRED',
  },
  {
    code: 'INV-DENIED-2026',
    role: USER_ROLES.GRS,
    userId: 'usr-demo-grs-denied',
    fullName: 'अनिल कुमार (डेमो)',
    designation: 'ग्राम रोजगार सहायक',
    status: 'DENIED',
  },
];

export interface MockDatabaseState {
  activeUserId: string | null;
  otpRequests: Record<string, { mobile: string; flow: 'CITIZEN' | 'BUSINESS'; requestedAt: number }>;
  users: Record<string, MockUser>;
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
    fullName: 'सीता बाई (डेमो)',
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
      panchName: `पंच सदस्य ${num} (डेमो)`,
    };
  });

  return {
    activeUserId: MOCK_ROLE_ACCOUNTS[USER_ROLES.CITIZEN].id,
    otpRequests: {},
    users,
    village: {
      id: DEFAULT_VILLAGE.id,
      code: DEFAULT_VILLAGE.code,
      lgdCode: 'LGD-234501',
      name: { hi: 'डेमो ग्राम पंचायत', en: 'Demo Gram Panchayat' },
      block: { hi: 'किरनापुर', en: 'Kirnapur' },
      district: { hi: 'बालाघाट', en: 'Balaghat' },
      state: { hi: 'मध्य प्रदेश', en: 'Madhya Pradesh' },
      totalWards: 15,
      population: 4250,
      families: 840,
    },
    wards,
    members: [
      {
        id: 'mem-1',
        fullName: 'कमला देवी उइके (डेमो)',
        role: USER_ROLES.SARPANCH,
        designation: { hi: 'सरपंच', en: 'Sarpanch' },
        officeHours: '10:30 AM - 02:00 PM',
        publicDeskContact: '07632-000101',
      },
      {
        id: 'mem-2',
        fullName: 'महेश वर्मा (डेमो)',
        role: USER_ROLES.UP_SARPANCH,
        designation: { hi: 'उप-सरपंच', en: 'Up-Sarpanch' },
        wardNumber: '05',
        publicDeskContact: '07632-000102',
      },
      {
        id: 'mem-3',
        fullName: 'राजेश शर्मा (डेमो)',
        role: USER_ROLES.SACHIV,
        designation: { hi: 'ग्राम पंचायत सचिव', en: 'Gram Panchayat Sachiv' },
        officeHours: '10:30 AM - 05:00 PM',
        publicDeskContact: '07632-000103',
      },
      {
        id: 'mem-4',
        fullName: 'सुनीता बघेल (डेमो)',
        role: USER_ROLES.SAHAYAK_SACHIV,
        designation: { hi: 'सहायक सचिव', en: 'Sahayak Sachiv' },
        publicDeskContact: '07632-000104',
      },
      {
        id: 'mem-5',
        fullName: 'दिलीप बिसेन (डेमो)',
        role: USER_ROLES.PANCH,
        designation: { hi: 'वार्ड पंच', en: 'Ward Panch' },
        wardNumber: '07',
        publicDeskContact: '07632-000105',
      },
    ],
    complaints: [
      {
        id: 'cmp-101',
        ticketNumber: 'GP-CMP-2026-101',
        citizenId: 'usr-demo-citizen-001',
        citizenName: 'रामेश्वर प्रसाद (डेमो)',
        title: 'वार्ड 04 हैंडपंप एवं पेयजल पाइपलाइन मरम्मत',
        description: 'मुख्य गली के पास पेयजल पाइपलाइन में रिसाव हो रहा है।',
        category: 'WATER',
        wardNumber: '04',
        status: 'IN_PROGRESS',
        priority: 'HIGH',
        createdAt: '2026-04-02T09:30:00.000Z',
        updatedAt: '2026-04-04T11:15:00.000Z',
        replies: [
          {
            id: 'rep-1',
            complaintId: 'cmp-101',
            authorId: 'usr-demo-sachiv-001',
            authorName: 'राजेश शर्मा (डेमो सचिव)',
            authorRole: USER_ROLES.SACHIV,
            message: 'मरम्मत दल को निरीक्षण हेतु भेजा गया है।',
            createdAt: '2026-04-04T11:15:00.000Z',
          },
        ],
      },
      {
        id: 'cmp-102',
        ticketNumber: 'GP-CMP-2026-102',
        citizenId: 'usr-demo-citizen-001',
        citizenName: 'रामेश्वर प्रसाद (डेमो)',
        title: 'स्टेडियम चौक के पास स्ट्रीट लाइट खराब',
        description: 'दो बिजली के खंभों पर एलईडी लाइट पिछले सप्ताह से बंद है।',
        category: 'ELECTRICITY',
        wardNumber: '04',
        status: 'RESOLVED',
        priority: 'MEDIUM',
        createdAt: '2026-03-20T08:00:00.000Z',
        updatedAt: '2026-03-24T16:00:00.000Z',
        replies: [],
      },
      {
        id: 'cmp-103',
        ticketNumber: 'GP-CMP-2026-103',
        citizenId: 'usr-demo-citizen-002',
        citizenName: 'सीता बाई (डेमो)',
        title: 'वार्ड 08 जल निकासी नाली सफाई',
        description: 'स्कूल मार्ग की नाली में कचरा जमा होने से पानी भर रहा है।',
        category: 'SANITATION',
        wardNumber: '08',
        status: 'PENDING',
        priority: 'MEDIUM',
        createdAt: '2026-04-05T10:00:00.000Z',
        updatedAt: '2026-04-05T10:00:00.000Z',
        replies: [],
      },
    ],
    notices: [
      {
        id: 'not-201',
        title: {
          hi: 'आगामी ग्राम सभा विशेष बैठक सूचना',
          en: 'Notice for Upcoming Special Gram Sabha Meeting',
        },
        summary: {
          hi: 'पंचायत भवन प्रांगण में जल संरक्षण एवं स्वच्छता कार्ययोजना पर चर्चा हेतु बैठक आयोजित है।',
          en: 'Meeting convened at Panchayat Bhavan to review water conservation and sanitation plans.',
        },
        category: 'GRAM_SABHA',
        publishedAt: '2026-04-06T08:30:00.000Z',
        isPinned: true,
        issuedBy: { hi: 'ग्राम पंचायत सचिव', en: 'Gram Panchayat Sachiv' },
      },
      {
        id: 'not-202',
        title: {
          hi: 'खरीफ बीज एवं मृदा स्वास्थ्य शिविर',
          en: 'Kharif Seed & Soil Health Camp',
        },
        summary: {
          hi: 'सभी किसानों से अनुरोध है कि किसान पंजीयन दस्तावेज साथ लाएं।',
          en: 'Farmers are requested to carry farmer registration IDs for soil testing.',
        },
        category: 'SCHEME',
        publishedAt: '2026-04-03T10:00:00.000Z',
        isPinned: false,
        issuedBy: { hi: 'कृषि समन्वय डेस्क', en: 'Agriculture Coordination Desk' },
      },
    ],
    schemes: [
      {
        id: 'sch-301',
        title: {
          hi: 'ग्रामीण आवास सहायता योजना (डेमो)',
          en: 'Rural Housing Assistance Scheme (Demo)',
        },
        summary: {
          hi: 'पात्र ग्रामीण परिवारों को पक्का आवास निर्माण हेतु किश्तों में सहायता।',
          en: 'Phased financial support for pucca housing for eligible rural families.',
        },
        department: { hi: 'ग्रामीण विकास विभाग', en: 'Rural Development Department' },
        category: 'HOUSING',
        eligibility: {
          hi: 'स्थायी निवासी एवं सर्वेक्षण सूची में पात्र परिवार',
          en: 'Permanent residents listed under eligible household survey',
        },
        status: 'ACTIVE',
      },
      {
        id: 'sch-302',
        title: {
          hi: 'सामाजिक सुरक्षा वृद्धावस्था पेंशन (डेमो)',
          en: 'Social Security Old-Age Pension (Demo)',
        },
        summary: {
          hi: 'वरिष्ठ नागरिकों को मासिक आर्थिक सहायता डीबीटी के माध्यम से।',
          en: 'Monthly DBT assistance for eligible senior citizens.',
        },
        department: { hi: 'सामाजिक न्याय विभाग', en: 'Social Justice Department' },
        category: 'PENSION',
        eligibility: {
          hi: '60 वर्ष या अधिक आयु के पात्र नागरिक',
          en: 'Eligible citizens aged 60 years and above',
        },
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
          hi: '1. पेयजल आपूर्ति समीक्षा, 2. मनरेगा वार्षिक कार्ययोजना, 3. स्ट्रीट लाइट विस्तार।',
          en: '1. Drinking water review, 2. Annual works plan, 3. Street light expansion.',
        },
        scheduledAt: '2026-04-20T11:00:00.000Z',
        venue: { hi: 'ग्राम पंचायत भवन प्रांगण', en: 'Gram Panchayat Bhavan Courtyard' },
        status: 'UPCOMING',
        suggestions: [
          {
            id: 'sug-1',
            meetingId: 'mtg-401',
            authorId: 'usr-demo-citizen-001',
            authorName: 'रामेश्वर प्रसाद (डेमो)',
            suggestion: 'प्राथमिक विद्यालय के बाहर सौर ऊर्जा प्रकाश व्यवस्था लगाई जाए।',
            createdAt: '2026-04-06T12:00:00.000Z',
          },
        ],
      },
    ],
    projects: [
      {
        id: 'prj-501',
        title: {
          hi: 'वार्ड 04 सीसी रोड एवं नाली निर्माण',
          en: 'Ward 04 CC Road & Drain Construction',
        },
        wardNumber: '04',
        budgetInr: 450000,
        spentInr: 295000,
        progressPercent: 68,
        status: 'ONGOING',
        startDate: '2026-01-15',
        expectedCompletionDate: '2026-05-30',
      },
      {
        id: 'prj-502',
        title: {
          hi: 'सामुदायिक भवन सौर पैनल स्थापना',
          en: 'Community Hall Solar Panel Installation',
        },
        wardNumber: '01',
        budgetInr: 220000,
        spentInr: 220000,
        progressPercent: 100,
        status: 'COMPLETED',
        startDate: '2025-11-01',
        expectedCompletionDate: '2026-02-15',
      },
    ],
    services: [
      {
        id: 'srv-601',
        businessName: 'संजय कृषि एवं बीज केंद्र (डेमो)',
        ownerName: 'संजय पटले (डेमो)',
        ownerUserId: 'usr-demo-business-001',
        category: 'AGRI_SUPPLY',
        wardNumber: '03',
        maskedPhone: '******3219',
        description: {
          hi: 'प्रमाणित बीज, जैविक खाद एवं कृषि उपकरण सलाह।',
          en: 'Certified seeds, organic fertilizers, and farming supply support.',
        },
        verificationStatus: 'VERIFIED',
      },
      {
        id: 'srv-602',
        businessName: 'नर्मदा लोक सेवा केंद्र (डेमो)',
        ownerName: 'रीना देवांगन (डेमो)',
        ownerUserId: 'usr-demo-business-002',
        category: 'CSC',
        wardNumber: '02',
        maskedPhone: '******4488',
        description: {
          hi: 'दस्तावेज़ प्रिंट, प्रमाण पत्र आवेदन एवं डिजिटल फॉर्म सहायता।',
          en: 'Document printing, certificate application, and digital form assistance.',
        },
        verificationStatus: 'VERIFIED',
      },
    ],
    notifications: [
      {
        id: 'ntf-701',
        userId: 'usr-demo-citizen-001',
        title: {
          hi: 'शिकायत GP-CMP-2026-101 अद्यतन',
          en: 'Complaint GP-CMP-2026-101 Updated',
        },
        message: {
          hi: 'आपकी पेयजल पाइपलाइन शिकायत पर सचिव द्वारा टिप्पणी जोड़ी गई है।',
          en: 'A reply has been added by Sachiv to your water pipeline complaint.',
        },
        category: 'COMPLAINT',
        isRead: false,
        createdAt: '2026-04-04T11:20:00.000Z',
        targetRoute: '/citizen/complaints/cmp-101',
      },
      {
        id: 'ntf-702',
        userId: 'usr-demo-citizen-001',
        title: {
          hi: 'आगामी ग्राम सभा बैठक',
          en: 'Upcoming Gram Sabha Meeting',
        },
        message: {
          hi: '20 अप्रैल को पंचायत भवन में ग्राम सभा आयोजित की जाएगी।',
          en: 'Gram Sabha meeting will be held on 20 April at Panchayat Bhavan.',
        },
        category: 'MEETING',
        isRead: false,
        createdAt: '2026-04-06T09:00:00.000Z',
        targetRoute: '/citizen/gram-sabha/mtg-401',
      },
      {
        id: 'ntf-703',
        userId: 'usr-demo-citizen-002',
        title: {
          hi: 'शिकायत पंजीकृत',
          en: 'Complaint Registered',
        },
        message: {
          hi: 'आपकी शिकायत GP-CMP-2026-103 दर्ज कर ली गई है।',
          en: 'Your complaint GP-CMP-2026-103 has been registered.',
        },
        category: 'COMPLAINT',
        isRead: false,
        createdAt: '2026-04-05T10:05:00.000Z',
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
  const targetId = headerUserId || currentDb.activeUserId;
  if (!targetId) {
    return null;
  }
  return currentDb.users[targetId] ?? null;
}
