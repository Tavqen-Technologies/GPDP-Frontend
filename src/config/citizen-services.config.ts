import type { GpdpIconKey } from '@/config/icon.config';
import { ROUTES } from '@/config/routes.config';
import type { LocalizedText } from '@/types';

export type CitizenServiceCategoryId =
  | 'CITIZEN_SERVICES'
  | 'PANCHAYAT_INFO'
  | 'COMPLAINTS_FEEDBACK'
  | 'DEVELOPMENT_FINANCE'
  | 'GRAM_SABHA_ANNOUNCEMENTS'
  | 'SCHEMES_DOCUMENTS'
  | 'LOCAL_SERVICES_FACILITIES'
  | 'ACCOUNT_PREFERENCES';

export interface CitizenServiceCategoryMeta {
  id: CitizenServiceCategoryId;
  code: string;
  label: LocalizedText;
}

export interface CitizenServiceItem {
  id: string;
  category: CitizenServiceCategoryId;
  iconKey: GpdpIconKey;
  title: LocalizedText;
  description: LocalizedText;
  href: string;
  requiresAuth?: boolean;
}

export const CITIZEN_SERVICE_CATEGORIES: readonly CitizenServiceCategoryMeta[] = [
  { id: 'CITIZEN_SERVICES', code: 'A', label: { hi: 'नागरिक सेवाएं', en: 'Citizen Services' } },
  { id: 'PANCHAYAT_INFO', code: 'B', label: { hi: 'पंचायत जानकारी', en: 'Panchayat Information' } },
  { id: 'COMPLAINTS_FEEDBACK', code: 'C', label: { hi: 'शिकायत और फीडबैक', en: 'Complaints & Feedback' } },
  { id: 'DEVELOPMENT_FINANCE', code: 'D', label: { hi: 'विकास एवं वित्त', en: 'Development & Finance' } },
  { id: 'GRAM_SABHA_ANNOUNCEMENTS', code: 'E', label: { hi: 'ग्राम सभा एवं सूचनाएं', en: 'Gram Sabha & Announcements' } },
  { id: 'SCHEMES_DOCUMENTS', code: 'F', label: { hi: 'योजनाएं और दस्तावेज़', en: 'Schemes & Documents' } },
  { id: 'LOCAL_SERVICES_FACILITIES', code: 'G', label: { hi: 'स्थानीय सेवाएं व सुविधाएं', en: 'Local Services & Facilities' } },
  { id: 'ACCOUNT_PREFERENCES', code: 'H', label: { hi: 'खाता और सेटिंग्स', en: 'Account & Preferences' } },
];

export const ALL_CITIZEN_SERVICES: readonly CitizenServiceItem[] = [
  {
    id: 'srv-register-complaint',
    category: 'COMPLAINTS_FEEDBACK',
    iconKey: 'complaints',
    title: { hi: 'शिकायत दर्ज करें', en: 'Register Complaint' },
    description: {
      hi: 'पेयजल, सड़क, नाली या बिजली से जुड़ी शिकायत फोटो सहित दर्ज करें।',
      en: 'Submit village infrastructure or civic grievances with photos and location.',
    },
    href: ROUTES.CITIZEN.COMPLAINT_NEW,
    requiresAuth: true,
  },
  {
    id: 'srv-track-complaint',
    category: 'COMPLAINTS_FEEDBACK',
    iconKey: 'trackComplaints',
    title: { hi: 'मेरी शिकायतें / स्थिति ट्रैक करें', en: 'My Complaints & Tracking' },
    description: {
      hi: 'शिकायत संख्या द्वारा कार्रवाई की स्थिति, टिप्पणी और समाधान देखें।',
      en: 'Track live action status, replies, reopen window, and submit feedback.',
    },
    href: ROUTES.CITIZEN.COMPLAINTS,
    requiresAuth: true,
  },
  {
    id: 'srv-notice-board',
    category: 'GRAM_SABHA_ANNOUNCEMENTS',
    iconKey: 'notices',
    title: { hi: 'डिजिटल सूचना पटल', en: 'Digital Notice Board' },
    description: {
      hi: 'पंचायत के आधिकारिक आदेश, सार्वजनिक सूचनाएं व दस्तावेज़ डाउनलोड करें।',
      en: 'Read official Panchayat notices, announcements, and download PDFs.',
    },
    href: ROUTES.CITIZEN.NOTICES,
  },
  {
    id: 'srv-gram-sabha',
    category: 'GRAM_SABHA_ANNOUNCEMENTS',
    iconKey: 'gramSabha',
    title: { hi: 'ग्राम सभा बैठकें', en: 'Gram Sabha Meetings' },
    description: {
      hi: 'आगामी ग्राम सभा तिथियां, कार्यसूची और सुझाव भेजें।',
      en: 'View upcoming meeting dates, agendas, and submit community suggestions.',
    },
    href: ROUTES.CITIZEN.GRAM_SABHA,
  },
  {
    id: 'srv-gram-sabha-decisions',
    category: 'SCHEMES_DOCUMENTS',
    iconKey: 'documents',
    title: { hi: 'दस्तावेज़ पुस्तकालय', en: 'Document Library' },
    description: {
      hi: 'आवेदन प्रपत्र, शासकीय आदेश, पंचायत प्रतिवेदन व सार्वजनिक अभिलेख डाउनलोड करें।',
      en: 'Search and download forms, government orders, reports, circulars, and public documents.',
    },
    href: ROUTES.CITIZEN.DOCUMENTS,
  },
  {
    id: 'srv-development-works',
    category: 'DEVELOPMENT_FINANCE',
    iconKey: 'projects',
    title: { hi: 'विकास कार्य', en: 'Development Works' },
    description: {
      hi: 'स्वीकृत बजट, व्यय और निर्माण कार्यों की वार्ड-वार प्रगति देखें।',
      en: 'Inspect transparent budget allocation and ongoing public works progress.',
    },
    href: ROUTES.CITIZEN.PROJECTS,
  },
  {
    id: 'srv-financial-transparency',
    category: 'DEVELOPMENT_FINANCE',
    iconKey: 'transparency',
    title: { hi: 'वित्तीय पारदर्शिता (बजट व व्यय)', en: 'Financial Transparency' },
    description: {
      hi: 'प्राप्तियां, आवंटन, व्यय विवरण व कार्य-वार बजट उपयोग देखें।',
      en: 'Inspect fund receipts, allocations, expenditures, and project budgets.',
    },
    href: ROUTES.CITIZEN.TRANSPARENCY,
  },
  {
    id: 'srv-feedback',
    category: 'COMPLAINTS_FEEDBACK',
    iconKey: 'feedback',
    title: { hi: 'नागरिक फीडबैक व सुझाव', en: 'Citizen Feedback & Contact' },
    description: {
      hi: 'पंचायत को फीडबैक, सुझाव या संपर्क संदेश भेजें और उत्तर ट्रैक करें।',
      en: 'Submit feedback, suggestions, or contact messages and view official replies.',
    },
    href: ROUTES.CITIZEN.FEEDBACK,
    requiresAuth: true,
  },
  {
    id: 'srv-schemes',
    category: 'SCHEMES_DOCUMENTS',
    iconKey: 'schemes',
    title: { hi: 'सरकारी योजनाएं', en: 'Government Schemes' },
    description: {
      hi: 'किसान, महिला, आवास, पेंशन और छात्र कल्याण योजनाओं की पात्रता देखें।',
      en: 'Check eligibility and benefits across farmer, housing, pension & welfare schemes.',
    },
    href: ROUTES.CITIZEN.SCHEMES,
  },
  {
    id: 'srv-village-profile',
    category: 'PANCHAYAT_INFO',
    iconKey: 'villageProfile',
    title: { hi: 'ग्राम प्रोफ़ाइल एवं सुविधाएं', en: 'Village Profile & Facilities' },
    description: {
      hi: 'पंचायत कोड, LGD कोड, जनसंख्या, वार्ड निर्देशिका व सार्वजनिक सुविधाएं।',
      en: 'Panchayat & LGD codes, demographics, ward directory & public facilities.',
    },
    href: ROUTES.CITIZEN.VILLAGE_PROFILE,
  },
  {
    id: 'srv-members',
    category: 'PANCHAYAT_INFO',
    iconKey: 'members',
    title: { hi: 'पंचायत प्रतिनिधि एवं संपर्क', en: 'Panchayat Representatives' },
    description: {
      hi: 'सरपंच, सचिव एवं वार्ड पंच की सार्वजनिक भूमिका और संपर्क विवरण।',
      en: 'Public directory of elected Sarpanch, Sachiv, and ward members.',
    },
    href: ROUTES.CITIZEN.MEMBERS,
  },
  {
    id: 'srv-local-services',
    category: 'LOCAL_SERVICES_FACILITIES',
    iconKey: 'localServices',
    title: { hi: 'स्थानीय सेवाएं व व्यवसाय', en: 'Local Services & Businesses' },
    description: {
      hi: 'सत्यापित इलेक्ट्रीशियन, प्लंबर, कृषि व स्वास्थ्य सेवाएं खोजें।',
      en: 'Find Panchayat-verified local electricians, plumbers, medical & repair shops.',
    },
    href: ROUTES.CITIZEN.LOCAL_SERVICES,
  },
  {
    id: 'srv-facilities',
    category: 'LOCAL_SERVICES_FACILITIES',
    iconKey: 'facilities',
    title: { hi: 'सार्वजनिक सुविधाएं एवं संपर्क', en: 'Facilities & Contacts' },
    description: {
      hi: 'विद्यालय, स्वास्थ्य केंद्र, आंगनवाड़ी, जल, बिजली व आपातकालीन संपर्क।',
      en: 'Schools, health center, Anganwadi, water, electricity, and emergency contacts.',
    },
    href: ROUTES.CITIZEN.FACILITIES,
  },
  {
    id: 'srv-notifications',
    category: 'CITIZEN_SERVICES',
    iconKey: 'notifications',
    title: { hi: 'अधिसूचनाएं एवं अलर्ट', en: 'Notifications & Alerts' },
    description: {
      hi: 'शिकायत अपडेट व ग्राम सभा सूचनाओं की ताज़ा जानकारी प्राप्त करें।',
      en: 'Stay updated on complaint progress and village alerts.',
    },
    href: ROUTES.CITIZEN.NOTIFICATIONS,
    requiresAuth: true,
  },
  {
    id: 'srv-profile',
    category: 'ACCOUNT_PREFERENCES',
    iconKey: 'profile',
    title: { hi: 'मेरी प्रोफ़ाइल व सेटिंग्स', en: 'My Profile & Preferences' },
    description: {
      hi: 'वार्ड, नाम, भाषा और सुलभता प्राथमिकताएं प्रबंधित करें।',
      en: 'Manage your citizen profile, ward details, and language preferences.',
    },
    href: ROUTES.CITIZEN.PROFILE,
    requiresAuth: true,
  },
];
