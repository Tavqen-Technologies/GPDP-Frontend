import type { Panchayat } from '@/types';

export interface HierarchicalLocationTree {
  state: string;
  districts: {
    name: string;
    blocks: {
      name: string;
      panchayatIds: string[];
    }[];
  }[];
}

export const INITIAL_PANCHAYATS: readonly Panchayat[] = [
  {
    id: 'GP-001',
    code: 'UMW001',
    slug: 'umarwada',
    shortName: 'Umarwada',
    name: { hi: 'ग्राम पंचायत उमरवाड़ा', en: 'Umarwada Gram Panchayat' },
    block: { hi: 'उमरवाड़ा', en: 'Umarwada' },
    district: { hi: 'बालाघाट', en: 'Balaghat' },
    state: { hi: 'मध्य प्रदेश', en: 'Madhya Pradesh' },
    totalWards: 15,
    status: 'ACTIVE',
    createdAt: '2026-01-10T09:00:00.000Z',
  },
  {
    id: 'GP-002',
    code: 'RMP001',
    slug: 'rampur',
    shortName: 'Rampur',
    name: { hi: 'ग्राम पंचायत रामपुर', en: 'Rampur Gram Panchayat' },
    block: { hi: 'उमरवाड़ा', en: 'Umarwada' },
    district: { hi: 'बालाघाट', en: 'Balaghat' },
    state: { hi: 'मध्य प्रदेश', en: 'Madhya Pradesh' },
    totalWards: 12,
    status: 'ACTIVE',
    createdAt: '2026-01-12T09:00:00.000Z',
  },
  {
    id: 'GP-003',
    code: 'SNP001',
    slug: 'sonpur',
    shortName: 'Sonpur',
    name: { hi: 'ग्राम पंचायत सोनपुर', en: 'Sonpur Gram Panchayat' },
    block: { hi: 'किरनापुर', en: 'Kirnapur' },
    district: { hi: 'बालाघाट', en: 'Balaghat' },
    state: { hi: 'मध्य प्रदेश', en: 'Madhya Pradesh' },
    totalWards: 10,
    status: 'ACTIVE',
    createdAt: '2026-01-15T09:00:00.000Z',
  },
];

export const PANCHAYAT_VILLAGES: Record<string, string[]> = {
  'GP-001': ['Umarwada', 'Umarwada Kala', 'Pipariya'],
  'GP-002': ['Rampur', 'Rampur Khurd'],
  'GP-003': ['Sonpur', 'Sonpur Tola'],
};

export function getWardsForPanchayat(panchayat: Panchayat | undefined): { id: string; number: string; labelHi: string; labelEn: string }[] {
  const total = panchayat?.totalWards ?? 15;
  return Array.from({ length: total }, (_, idx) => {
    const num = String(idx + 1).padStart(2, '0');
    return {
      id: `ward-${num}`,
      number: num,
      labelHi: `वार्ड ${num}`,
      labelEn: `Ward ${num}`,
    };
  });
}
