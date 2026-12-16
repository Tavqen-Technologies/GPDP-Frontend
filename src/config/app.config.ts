import type { AppLocale, VillageContext } from '@/types';
import { environment } from './environment';

export const DEFAULT_VILLAGE: VillageContext = {
  id: 'gp-adarsh-001',
  code: 'GP-001',
  name: {
    hi: 'आदर्श ग्राम पंचायत',
    en: 'Adarsh Gram Panchayat',
  },
  district: {
    hi: 'मॉडल जिला',
    en: 'Model District',
  },
  state: {
    hi: 'मध्य प्रदेश',
    en: 'Madhya Pradesh',
  },
};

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
} as const;
