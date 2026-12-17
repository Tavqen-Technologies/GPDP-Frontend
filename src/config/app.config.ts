import type { AppLocale, VillageContext } from '@/types';
import { environment } from './environment';

export const DEFAULT_VILLAGE: VillageContext = {
  id: 'gp-demo-001',
  code: 'GP-001',
  name: {
    hi: 'ग्राम पंचायत किरनापुर',
    en: 'Kirnapur Gram Panchayat',
  },
  district: {
    hi: 'बालाघाट',
    en: 'Balaghat',
  },
  state: {
    hi: 'मध्य प्रदेश',
    en: 'Madhya Pradesh',
  },
};

export interface EmergencyContactItem {
  id: string;
  label: { hi: string; en: string };
  number: string;
  isDemoNumber: boolean;
}

export const DEMO_EMERGENCY_CONTACTS: readonly EmergencyContactItem[] = [
  {
    id: 'national-emergency',
    label: { hi: 'आपातकालीन सहायता', en: 'Emergency Helpline' },
    number: '112',
    isDemoNumber: true,
  },
  {
    id: 'ambulance',
    label: { hi: 'स्वास्थ्य / एम्बुलेंस', en: 'Medical / Ambulance' },
    number: '108',
    isDemoNumber: true,
  },
  {
    id: 'panchayat-desk',
    label: { hi: 'ग्राम पंचायत सहायता डेस्क', en: 'Panchayat Help Desk' },
    number: '+91-0000-000100',
    isDemoNumber: true,
  },
] as const;

export interface PanchayatOfficeInfo {
  address: { hi: string; en: string };
  publicPhone: string;
  email: string;
  hours: { hi: string; en: string };
}

export const DEMO_OFFICE_INFO: PanchayatOfficeInfo = {
  address: {
    hi: 'ग्राम पंचायत भवन, मुख्य बाजार मार्ग, किरनापुर, बालाघाट (म.प्र.)',
    en: 'Gram Panchayat Bhavan, Main Market Road, Kirnapur, Balaghat (MP)',
  },
  publicPhone: '+91-0000-000100',
  email: 'helpdesk@grampanchayat.example',
  hours: {
    hi: 'सोमवार – शनिवार, सुबह 10:30 से शाम 05:30 बजे तक',
    en: 'Mon – Sat, 10:30 AM – 05:30 PM',
  },
};

export const APP_CONFIG = {
  name: environment.appName,
  shortName: 'GPDP',
  vendor: 'TAVQEN Technologies',
  vendorUrl: 'https://tavqentechnologies.com/',
  description: {
    hi: 'ग्राम पंचायत डिजिटल प्लेटफ़ॉर्म — पारदर्शी एवं नागरिक-केंद्रित ग्राम शासन',
    en: 'Gram Panchayat Digital Platform — Transparent & Citizen-Centric Village Governance',
  },
  defaultLocale: environment.defaultLocale as AppLocale,
  supportedLocales: ['hi', 'en'] as readonly AppLocale[],
  timezone: 'Asia/Kolkata',
  defaultPaginationSize: 10,
  maxPaginationSize: 50,
  multiVillageSupported: false,
  activeVillage: DEFAULT_VILLAGE,
  officeInfo: DEMO_OFFICE_INFO,
  emergencyContacts: DEMO_EMERGENCY_CONTACTS,
} as const;
