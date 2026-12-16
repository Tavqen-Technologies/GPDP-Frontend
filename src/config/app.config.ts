import type { AppLocale, VillageContext } from '@/types';
import { environment } from './environment';

export const DEFAULT_VILLAGE: VillageContext = {
  id: 'gp-demo-001',
  code: 'GP-001',
  name: {
    hi: 'डेमो ग्राम पंचायत',
    en: 'Demo Gram Panchayat',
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
    label: { hi: 'आपातकालीन सहायता (डेमो संदर्भ)', en: 'Emergency Helpline (Demo Ref)' },
    number: '112',
    isDemoNumber: true,
  },
  {
    id: 'ambulance',
    label: { hi: 'स्वास्थ्य / एम्बुलेंस (डेमो संदर्भ)', en: 'Medical / Ambulance (Demo Ref)' },
    number: '108',
    isDemoNumber: true,
  },
  {
    id: 'panchayat-desk',
    label: { hi: 'ग्राम पंचायत सहायता डेस्क (डेमो)', en: 'Panchayat Help Desk (Demo)' },
    number: '+91-0000-000100',
    isDemoNumber: true,
  },
] as const;

export const APP_CONFIG = {
  name: environment.appName,
  shortName: 'GPDP',
  vendor: 'TAVQEN Technologies',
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
  emergencyContacts: DEMO_EMERGENCY_CONTACTS,
} as const;
