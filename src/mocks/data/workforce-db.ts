/**
 * Centralized Shared Workforce, Labour, Attendance, Documents & Work Reports Store.
 * Serves Mate, GRS, Sachiv & Sarpanch dashboards from ONE shared state persisted in IndexedDB
 * and synchronized across browser tabs via BroadcastChannel.
 */

import { getCrossRoleMockDb } from '@/features/portals/data/cross-role-mock-db';
import type { PortalRoleSlug } from '@/features/portals/types';
import { getSarpanchMockDb } from '@/features/sarpanch/data/sarpanch-mock-db';
import type {
  AttendanceSheet,
  DailyWorkReport,
  LabourDocumentRecord,
  LabourRecord,
  WorkMediaStage,
  WorksiteProject,
} from '@/features/workforce/types';
import { getMockDb } from '@/mocks/data/mock-db';
import {
  loadOperationalState,
  OPERATIONAL_KEYS,
  saveOperationalBackup,
  saveOperationalState,
} from '@/mocks/persistence/operational-persistence';
import { appendIdentityAudit, getIdentityMockDb } from '@/mocks/data/users';
import { maskMobile } from '@/utils/mask-mobile';
import { USER_ROLES, type UserRole } from '@/types';

const WORKFORCE_DB_NAME = 'gpdp_workforce_v1';
const WORKFORCE_STORE = 'kv';
const WORKFORCE_KEY = 'workforce_state';
const WORKFORCE_CHANNEL = 'gpdp_workforce_sync';
const WORKFORCE_VERSION = 1;

export interface UploadedPrivateFileRecord {
  id: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  status: 'PENDING' | 'READY' | 'REJECTED';
  previewUrl: string;
  uploadedBy: string;
  uploadedAt: string;
}

export interface WorkforceMockDatabase {
  version: number;
  projects: WorksiteProject[];
  labours: LabourRecord[];
  attendanceSheets: AttendanceSheet[];
  documents: LabourDocumentRecord[];
  workReports: DailyWorkReport[];
  filesById: Record<string, UploadedPrivateFileRecord>;
  sequences: {
    labour: number;
    sheet: number;
    document: number;
    report: number;
  };
}

export function getTodayKolkataDate(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

function createInitialWorkforceState(includeTestFixtures = false): WorkforceMockDatabase {
  if (!includeTestFixtures) {
    return {
      version: WORKFORCE_VERSION,
      projects: [],
      labours: [],
      attendanceSheets: [],
      documents: [],
      workReports: [],
      filesById: {},
      sequences: {
        labour: 0,
        sheet: 0,
        document: 0,
        report: 0,
      },
    };
  }

  const todayIst = getTodayKolkataDate();
  const sarpanchProjects = getSarpanchMockDb().projects;
  const firstSar = sarpanchProjects[0];

  const projects: WorksiteProject[] = [
    {
      id: 'wrk-umw-101',
      workCode: firstSar?.code ?? 'WRK-2026-27-0001',
      panchayatId: 'GP-001',
      title: {
        hi: 'वार्ड 09 नहर मेड़ बंधान एवं गाद सफाई कार्य',
        en: 'Ward 09 Canal Bunding & Desilting Work',
      },
      worksiteName: {
        hi: 'उमरवाड़ा पूर्वी नहर खंड-B',
        en: 'Umarwada East Canal Sector-B',
      },
      villageName: { hi: 'उमरवाड़ा', en: 'Umarwada' },
      wardNumber: '09',
      category: { hi: 'जल संरक्षण', en: 'Water Conservation' },
      status: 'IN_PROGRESS',
      progressPct: firstSar?.actualPercent ?? 62,
      isPublished: true,
      assignedMateId: 'usr-demo-mate-001',
      assignedMateName: 'अनीता मरकाम',
      assignedGrsId: 'usr-demo-grs-001',
      startDate: '2026-03-10',
      targetDate: '2026-05-30',
      updatedAt: `${todayIst}T09:00:00.000Z`,
      media: [
        {
          id: 'wmed-101',
          fileId: 'seed-file-before-1',
          stage: 'BEFORE',
          caption: { hi: 'कार्य पूर्व नहर स्थल स्थिति', en: 'Canal site before commencement' },
          url: '/images/carousel/banner-3.jpeg',
          uploadedBy: 'usr-demo-mate-001',
          uploadedByName: 'अनीता मरकाम',
          uploadedAt: '2026-03-10T08:30:00.000Z',
          isPublished: true,
        },
      ],
    },
    {
      id: 'wrk-umw-102',
      workCode: 'WRK-2026-27-0002',
      panchayatId: 'GP-001',
      title: {
        hi: 'वार्ड 09 स्कूल पहुंच सीसी सड़क एवं नाली निर्माण',
        en: 'Ward 09 School Approach CC Road & Drain',
      },
      worksiteName: {
        hi: 'शासकीय प्राथमिक शाला मार्ग',
        en: 'Govt Primary School Road Site',
      },
      villageName: { hi: 'उमरवाड़ा', en: 'Umarwada' },
      wardNumber: '09',
      category: { hi: 'सड़क व नाली', en: 'Roads & Drainage' },
      status: 'IN_PROGRESS',
      progressPct: 45,
      isPublished: true,
      assignedMateId: 'usr-demo-mate-001',
      assignedMateName: 'अनीता मरकाम',
      assignedGrsId: 'usr-demo-grs-001',
      startDate: '2026-03-22',
      targetDate: '2026-06-15',
      updatedAt: `${todayIst}T09:15:00.000Z`,
      media: [],
    },
    {
      id: 'wrk-umw-205',
      workCode: 'WRK-2026-27-0005',
      panchayatId: 'GP-001',
      title: {
        hi: 'वार्ड 02 पंचायत भवन परिसर पेवर ब्लॉक कार्य',
        en: 'Ward 02 Panchayat Campus Paver Block Work',
      },
      worksiteName: {
        hi: 'पंचायत भवन प्रांगण',
        en: 'Panchayat Bhawan Courtyard',
      },
      villageName: { hi: 'उमरवाड़ा', en: 'Umarwada' },
      wardNumber: '02',
      category: { hi: 'भवन व परिसर', en: 'Buildings & Campus' },
      status: 'IN_PROGRESS',
      progressPct: 78,
      isPublished: true,
      assignedMateId: 'usr-mate-ward02-other',
      assignedMateName: 'राकेश उइके',
      assignedGrsId: 'usr-demo-grs-001',
      startDate: '2026-02-18',
      targetDate: '2026-05-10',
      updatedAt: `${todayIst}T08:00:00.000Z`,
      media: [],
    },
    {
      id: 'wrk-umw-103',
      workCode: 'WRK-2026-27-0003',
      panchayatId: 'GP-001',
      title: {
        hi: 'वार्ड 09 सामुदायिक कुआं जीर्णोद्धार',
        en: 'Ward 09 Community Well Restoration',
      },
      worksiteName: {
        hi: 'हनुमान मंदिर चौपाल कुआं',
        en: 'Hanuman Temple Chaupal Well',
      },
      villageName: { hi: 'उमरवाड़ा', en: 'Umarwada' },
      wardNumber: '09',
      category: { hi: 'पेयजल', en: 'Drinking Water' },
      status: 'COMPLETED',
      progressPct: 100,
      isPublished: true,
      assignedMateId: 'usr-demo-mate-001',
      assignedMateName: 'अनीता मरकाम',
      assignedGrsId: 'usr-demo-grs-001',
      startDate: '2026-01-12',
      targetDate: '2026-03-01',
      actualEndDate: '2026-02-27',
      updatedAt: '2026-02-27T17:00:00.000Z',
      media: [],
    },
  ];

  const prj0 = projects[0]!;
  const prj1 = projects[1]!;
  const prj2 = projects[2]!;

  const labours: LabourRecord[] = [
    {
      id: 'lab-001',
      labourCode: 'UMW001-LAB-001',
      panchayatId: 'GP-001',
      fullName: 'कमलेश पटले',
      mobile: '9826100101',
      maskedMobile: maskMobile('9826100101'),
      villageName: 'Umarwada',
      wardNumber: '09',
      address: 'नहर मोहल्ला, वार्ड 09, उमरवाड़ा',
      jobCardNumber: 'MP-21-004-009-101',
      category: 'UNSKILLED',
      projectId: 'wrk-umw-101',
      projectTitle: prj0.title,
      worksiteName: prj0.worksiteName,
      joiningDate: '2026-03-10',
      status: 'ACTIVE',
      createdBy: 'usr-demo-mate-001',
      createdByName: 'अनीता मरकाम',
      createdAt: '2026-03-10T08:00:00.000Z',
      updatedAt: '2026-03-10T08:00:00.000Z',
    },
    {
      id: 'lab-002',
      labourCode: 'UMW001-LAB-002',
      panchayatId: 'GP-001',
      fullName: 'रेखा उइके',
      mobile: '9826100102',
      maskedMobile: maskMobile('9826100102'),
      villageName: 'Umarwada',
      wardNumber: '09',
      address: 'शाला मोहल्ला, वार्ड 09, उमरवाड़ा',
      jobCardNumber: 'MP-21-004-009-102',
      category: 'UNSKILLED',
      projectId: 'wrk-umw-101',
      projectTitle: prj0.title,
      worksiteName: prj0.worksiteName,
      joiningDate: '2026-03-11',
      status: 'ACTIVE',
      createdBy: 'usr-demo-mate-001',
      createdByName: 'अनीता मरकाम',
      createdAt: '2026-03-11T08:00:00.000Z',
      updatedAt: '2026-03-11T08:00:00.000Z',
    },
    {
      id: 'lab-003',
      labourCode: 'UMW001-LAB-003',
      panchayatId: 'GP-001',
      fullName: 'हरिओम गोंड',
      mobile: '9826100103',
      maskedMobile: maskMobile('9826100103'),
      villageName: 'Umarwada',
      wardNumber: '09',
      address: 'पूर्वी टोला, वार्ड 09, उमरवाड़ा',
      jobCardNumber: 'MP-21-004-009-103',
      category: 'MASON',
      projectId: 'wrk-umw-102',
      projectTitle: prj1.title,
      worksiteName: prj1.worksiteName,
      joiningDate: '2026-03-22',
      status: 'ACTIVE',
      createdBy: 'usr-demo-mate-001',
      createdByName: 'अनीता मरकाम',
      createdAt: '2026-03-22T08:00:00.000Z',
      updatedAt: '2026-03-22T08:00:00.000Z',
    },
    {
      id: 'lab-004',
      labourCode: 'UMW001-LAB-004',
      panchayatId: 'GP-001',
      fullName: 'संगीता इनवाती',
      mobile: '9826100104',
      maskedMobile: maskMobile('9826100104'),
      villageName: 'Umarwada',
      wardNumber: '02',
      address: 'मंदिर चौक, वार्ड 02, उमरवाड़ा',
      jobCardNumber: 'MP-21-004-002-204',
      category: 'HELPER',
      projectId: 'wrk-umw-205',
      projectTitle: prj2.title,
      worksiteName: prj2.worksiteName,
      joiningDate: '2026-02-20',
      status: 'ACTIVE',
      createdBy: 'usr-mate-ward02-other',
      createdByName: 'राकेश उइके',
      createdAt: '2026-02-20T08:00:00.000Z',
      updatedAt: '2026-02-20T08:00:00.000Z',
    },
  ];

  const attendanceSheets: AttendanceSheet[] = [
    {
      id: 'att-sheet-001',
      sheetCode: 'ATT-2026-001',
      panchayatId: 'GP-001',
      projectId: 'wrk-umw-101',
      projectTitle: prj0.title,
      workCode: prj0.workCode,
      worksiteName: prj0.worksiteName,
      villageName: 'Umarwada',
      wardNumber: '09',
      attendanceDate: '2026-04-14',
      mateId: 'usr-demo-mate-001',
      mateName: 'अनीता मरकाम',
      status: 'VERIFIED',
      rows: [
        {
          labourId: 'lab-001',
          labourCode: 'UMW001-LAB-001',
          labourName: 'कमलेश पटले',
          category: 'UNSKILLED',
          status: 'PRESENT',
          remarks: '',
        },
        {
          labourId: 'lab-002',
          labourCode: 'UMW001-LAB-002',
          labourName: 'रेखा उइके',
          category: 'UNSKILLED',
          status: 'PRESENT',
          remarks: '',
        },
      ],
      totalCount: 2,
      presentCount: 2,
      absentCount: 0,
      halfDayCount: 0,
      submittedAt: '2026-04-14T10:15:00.000Z',
      verifiedBy: 'usr-demo-grs-001',
      verifiedByName: 'विनोद राहंगडाले',
      verifiedAt: '2026-04-14T16:30:00.000Z',
      rejectedReason: null,
      correctionHistory: [
        {
          id: 'ch-1',
          action: 'SUBMITTED',
          actorId: 'usr-demo-mate-001',
          actorName: 'अनीता मरकाम',
          actorRole: USER_ROLES.MATE,
          timestamp: '2026-04-14T10:15:00.000Z',
          summary: 'Present: 2, Absent: 0, Half Day: 0',
        },
        {
          id: 'ch-2',
          action: 'VERIFIED',
          actorId: 'usr-demo-grs-001',
          actorName: 'विनोद राहंगडाले',
          actorRole: USER_ROLES.GRS,
          timestamp: '2026-04-14T16:30:00.000Z',
          summary: 'Verified on worksite inspection',
        },
      ],
      updatedAt: '2026-04-14T16:30:00.000Z',
    },
  ];

  const documents: LabourDocumentRecord[] = [
    {
      id: 'ldoc-001',
      documentCode: 'LDOC-2026-001',
      panchayatId: 'GP-001',
      labourId: 'lab-001',
      labourCode: 'UMW001-LAB-001',
      labourName: 'कमलेश पटले',
      projectId: 'wrk-umw-101',
      projectTitle: prj0.title,
      category: 'JOB_CARD',
      fileId: 'seed-doc-001',
      fileName: 'job-card-kamlesh.pdf',
      mimeType: 'application/pdf',
      sizeBytes: 142800,
      previewUrl: '/documents/sample-notice.pdf',
      status: 'VERIFIED',
      uploadedBy: 'usr-demo-mate-001',
      uploadedByName: 'अनीता मरकाम',
      uploadedAt: '2026-03-11T09:00:00.000Z',
      reviewedBy: 'usr-demo-grs-001',
      reviewedByName: 'विनोद राहंगडाले',
      reviewedAt: '2026-03-12T11:30:00.000Z',
      rejectionReason: null,
      version: 1,
      history: [
        {
          id: 'dh-1',
          action: 'UPLOADED',
          actorName: 'अनीता मरकाम',
          actorRole: USER_ROLES.MATE,
          timestamp: '2026-03-11T09:00:00.000Z',
        },
        {
          id: 'dh-2',
          action: 'VERIFIED',
          actorName: 'विनोद राहंगडाले',
          actorRole: USER_ROLES.GRS,
          timestamp: '2026-03-12T11:30:00.000Z',
        },
      ],
    },
  ];

  const workReports: DailyWorkReport[] = [
    {
      id: 'wrep-001',
      reportCode: 'DWR-2026-001',
      panchayatId: 'GP-001',
      projectId: 'wrk-umw-101',
      projectTitle: prj0.title,
      workCode: prj0.workCode,
      worksiteName: prj0.worksiteName,
      wardNumber: '09',
      reportDate: '2026-04-14',
      attendanceSheetId: 'att-sheet-001',
      presentCount: 2,
      absentCount: 0,
      halfDayCount: 0,
      workCompletedSummary: 'पूर्वी नहर मेड़ के 120 मीटर हिस्से से गाद हटाई गई और किनारों की मजबूती की गई।',
      previousProgressPct: 58,
      updatedProgressPct: firstSar?.actualPercent ?? 62,
      materialsUsed: 'मिट्टी भराव, पत्थर पिचिंग (स्थानीय सामग्री)',
      worksiteIssues: 'कोई बड़ी बाधा नहीं',
      remarks: 'निर्धारित मानक के अनुसार प्रगति।',
      photoFileIds: ['seed-file-before-1'],
      photoUrls: ['/images/carousel/banner-3.jpeg'],
      submittedBy: 'usr-demo-mate-001',
      submittedByName: 'अनीता मरकाम',
      createdAt: '2026-04-14T17:00:00.000Z',
    },
  ];

  return {
    version: WORKFORCE_VERSION,
    projects,
    labours,
    attendanceSheets,
    documents,
    workReports,
    filesById: {
      'seed-file-before-1': {
        id: 'seed-file-before-1',
        fileName: 'canal-before.jpeg',
        mimeType: 'image/jpeg',
        sizeBytes: 185000,
        status: 'READY',
        previewUrl: '/images/carousel/banner-3.jpeg',
        uploadedBy: 'usr-demo-mate-001',
        uploadedAt: '2026-03-10T08:30:00.000Z',
      },
      'seed-doc-001': {
        id: 'seed-doc-001',
        fileName: 'job-card-kamlesh.pdf',
        mimeType: 'application/pdf',
        sizeBytes: 142800,
        status: 'READY',
        previewUrl: '/documents/sample-notice.pdf',
        uploadedBy: 'usr-demo-mate-001',
        uploadedAt: '2026-03-11T09:00:00.000Z',
      },
    },
    sequences: {
      labour: 4,
      sheet: 1,
      document: 1,
      report: 1,
    },
  };
}

let workforceDb: WorkforceMockDatabase = createInitialWorkforceState(false);
let hydratedOnce = false;

const DUMMY_PROJECT_SIGNATURES = new Map<string, string>([
  ['wrk-umw-101', 'usr-demo-mate-001'],
  ['wrk-umw-102', 'usr-demo-mate-001'],
  ['wrk-umw-205', 'usr-mate-ward02-other'],
  ['wrk-umw-103', 'usr-demo-mate-001'],
]);
const DUMMY_LABOUR_SIGNATURES = new Map<string, string>([
  ['lab-001', 'usr-demo-mate-001'],
  ['lab-002', 'usr-demo-mate-001'],
  ['lab-003', 'usr-demo-mate-001'],
  ['lab-004', 'usr-mate-ward02-other'],
]);

function cleanVerifiedDummyWorkforceRecords(state: WorkforceMockDatabase): {
  cleaned: WorkforceMockDatabase;
  removedCounts: Record<string, number>;
} {
  const projects = state.projects.filter(
    (p) => DUMMY_PROJECT_SIGNATURES.get(p.id) !== p.assignedMateId,
  );
  const labours = state.labours.filter(
    (l) => DUMMY_LABOUR_SIGNATURES.get(l.id) !== l.createdBy,
  );
  const attendanceSheets = state.attendanceSheets.filter(
    (s) => !(s.id === 'att-sheet-001' && s.sheetCode === 'ATT-2026-001' && s.mateId === 'usr-demo-mate-001'),
  );
  const documents = state.documents.filter(
    (d) => !(d.id === 'ldoc-001' && d.documentCode === 'LDOC-2026-001' && d.uploadedBy === 'usr-demo-mate-001'),
  );
  const workReports = state.workReports.filter(
    (r) => !(r.id === 'wrep-001' && r.reportCode === 'DWR-2026-001' && r.submittedBy === 'usr-demo-mate-001'),
  );
  const filesById = { ...state.filesById };
  if (filesById['seed-file-before-1']?.uploadedBy === 'usr-demo-mate-001') {
    delete filesById['seed-file-before-1'];
  }
  if (filesById['seed-doc-001']?.uploadedBy === 'usr-demo-mate-001') {
    delete filesById['seed-doc-001'];
  }

  return {
    cleaned: {
      ...state,
      projects,
      labours,
      attendanceSheets,
      documents,
      workReports,
      filesById,
    },
    removedCounts: {
      projects: state.projects.length - projects.length,
      labours: state.labours.length - labours.length,
      attendanceSheets: state.attendanceSheets.length - attendanceSheets.length,
      documents: state.documents.length - documents.length,
      workReports: state.workReports.length - workReports.length,
    },
  };
}

function openWorkforceIdb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(WORKFORCE_DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(WORKFORCE_STORE)) {
          db.createObjectStore(WORKFORCE_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function readWorkforceFromIdb(): Promise<WorkforceMockDatabase | null> {
  const db = await openWorkforceIdb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(WORKFORCE_STORE, 'readonly');
      const req = tx.objectStore(WORKFORCE_STORE).get(WORKFORCE_KEY);
      req.onsuccess = () => resolve((req.result as WorkforceMockDatabase | undefined) ?? null);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function hydrateWorkforceMockDb(): Promise<void> {
  const saved = await readWorkforceFromIdb();
  if (saved && saved.version === WORKFORCE_VERSION && Array.isArray(saved.projects)) {
    const cleanupDone = await loadOperationalState<{ version: number }>(
      OPERATIONAL_KEYS.WORKFORCE_CLEANUP_VERSION,
    );
    if (!cleanupDone) {
      await saveOperationalBackup('workforce_pre_cleanup_v1', saved);
      const { cleaned, removedCounts } = cleanVerifiedDummyWorkforceRecords(saved);
      workforceDb = cleaned;
      await persistWorkforceMockDb(false);
      await saveOperationalState(OPERATIONAL_KEYS.WORKFORCE_CLEANUP_VERSION, {
        version: 1,
        completedAt: new Date().toISOString(),
        removedCounts,
      });
    } else {
      workforceDb = saved;
    }
  } else {
    workforceDb = createInitialWorkforceState(false);
    await persistWorkforceMockDb(false);
  }
  hydratedOnce = true;

  if (typeof BroadcastChannel !== 'undefined' && typeof window !== 'undefined') {
    try {
      const ch = new BroadcastChannel(WORKFORCE_CHANNEL);
      ch.onmessage = () => {
        void readWorkforceFromIdb().then((latest) => {
          if (latest && latest.version === WORKFORCE_VERSION) {
            workforceDb = latest;
          }
        });
      };
    } catch {
      // BroadcastChannel optional
    }
  }
}

export async function persistWorkforceMockDb(broadcast = true): Promise<void> {
  const db = await openWorkforceIdb();
  if (db) {
    await new Promise<void>((resolve) => {
      try {
        const tx = db.transaction(WORKFORCE_STORE, 'readwrite');
        tx.objectStore(WORKFORCE_STORE).put(workforceDb, WORKFORCE_KEY);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      } catch {
        resolve();
      }
    });
  }
  if (broadcast && typeof BroadcastChannel !== 'undefined') {
    try {
      const ch = new BroadcastChannel(WORKFORCE_CHANNEL);
      ch.postMessage({ updatedAt: Date.now() });
      ch.close();
    } catch {
      // Ignore
    }
  }
}

export function getWorkforceMockDb(): WorkforceMockDatabase {
  if (!hydratedOnce && typeof indexedDB === 'undefined') {
    hydratedOnce = true;
  }
  return workforceDb;
}

export function resetWorkforceMockDb(includeTestFixtures = false): WorkforceMockDatabase {
  workforceDb = createInitialWorkforceState(includeTestFixtures);
  hydratedOnce = true;
  return workforceDb;
}

export function nextWorkforceCode(
  kind: keyof WorkforceMockDatabase['sequences'],
  panchayatCode = 'UMW001',
): string {
  workforceDb.sequences[kind] += 1;
  const num = String(workforceDb.sequences[kind]).padStart(3, '0');
  if (kind === 'labour') return `${panchayatCode}-LAB-${num}`;
  if (kind === 'sheet') return `ATT-2026-${num}`;
  if (kind === 'document') return `LDOC-2026-${num}`;
  return `DWR-2026-${num}`;
}

export function syncWorkProgressAcrossDbs(params: {
  projectId: string;
  progressPct: number;
  note: string;
  stage?: WorkMediaStage;
  photoUrl?: string;
  actorName: string;
}): void {
  const { projectId, progressPct, note, stage, photoUrl, actorName } = params;
  const nowIso = new Date().toISOString();
  const sarpanchDb = getSarpanchMockDb();
  const citizenDb = getMockDb();

  const wfProject = workforceDb.projects.find((p) => p.id === projectId);
  if (!wfProject) return;

  const sarPrj =
    sarpanchDb.projects.find((p) => p.code === wfProject.workCode || p.id === projectId) ??
    sarpanchDb.projects[0];

  if (sarPrj) {
    sarPrj.actualPercent = progressPct;
    sarPrj.status = progressPct >= 100 ? 'COMPLETED' : 'ACTIVE';
    sarPrj.remarks.unshift({
      id: `rmk-${Date.now()}`,
      text: `${actorName}: ${note || `${progressPct}% progress updated`}`,
      createdAt: nowIso,
      kind: 'UPDATE_REQUEST',
    });
  }

  // Only update public Citizen project if the work is explicitly published
  if (wfProject.isPublished) {
    const pubPrj =
      citizenDb.projects.find(
        (p) => p.workCode === wfProject.workCode || p.wardNumber === wfProject.wardNumber,
      ) ?? citizenDb.projects[0];
    if (pubPrj) {
      pubPrj.progressPercent = progressPct;
      pubPrj.status = progressPct >= 100 ? 'COMPLETED' : 'IN_PROGRESS';
      if (photoUrl && (stage === 'BEFORE' || stage === 'DURING' || stage === 'AFTER')) {
        pubPrj.media = [
          ...(pubPrj.media ?? []),
          {
            id: `pmed-${Date.now()}`,
            phase: stage,
            url: photoUrl,
            caption: { hi: note || wfProject.title.hi, en: note || wfProject.title.en },
            isPublished: true,
          },
        ];
      }
    }
  }
}

export function emitCrossRoleWorkforceEvent(params: {
  actorId: string;
  actorLoginId?: string;
  actorName: string;
  actorRole: UserRole;
  panchayatId: string;
  action: string;
  entityId: string;
  details: string;
  notifyRoles: PortalRoleSlug[];
  notifySarpanch?: boolean;
  titleHi: string;
  titleEn: string;
  msgHi: string;
  msgEn: string;
  hrefByRole?: Partial<Record<PortalRoleSlug | 'sarpanch', string>>;
}): void {
  const nowIso = new Date().toISOString();
  const crossDb = getCrossRoleMockDb();
  const sarpanchDb = getSarpanchMockDb();

  appendIdentityAudit({
    actorId: params.actorId,
    actorLoginId: params.actorLoginId ?? params.actorId,
    actorName: params.actorName,
    actorRole: params.actorRole,
    panchayatId: params.panchayatId,
    targetUserId: params.entityId,
    action: params.action,
    module: 'WORKFORCE',
    details: params.details,
    result: 'SUCCESS',
  });

  crossDb.auditLogs.unshift({
    id: `aud-wf-${Date.now()}`,
    timestamp: nowIso,
    actorName: params.actorName,
    actorRole: params.actorRole,
    action: params.action,
    target: params.entityId,
    module: 'workforce',
    result: 'SUCCESS',
  });

  crossDb.activities.unshift({
    id: `act-wf-${Date.now()}`,
    roleSlug: 'mate',
    title: { hi: params.titleHi, en: params.titleEn },
    description: { hi: params.msgHi, en: params.msgEn },
    actorName: params.actorName,
    timestamp: nowIso,
    tone: 'inProgress',
  });

  for (const slug of params.notifyRoles) {
    crossDb.notifications.unshift({
      id: `ntf-wf-${slug}-${Date.now()}-${Math.floor(Math.random() * 100)}`,
      roleSlug: slug,
      title: { hi: params.titleHi, en: params.titleEn },
      message: { hi: params.msgHi, en: params.msgEn },
      category: 'WORKFLOW',
      createdAt: nowIso,
      isRead: false,
      targetHref: params.hrefByRole?.[slug] ?? `/${slug}/attendance`,
    });
  }

  if (params.notifySarpanch) {
    sarpanchDb.notifications.unshift({
      id: `sntf-wf-${Date.now()}`,
      group: 'TODAY',
      category: 'WORKS',
      title: { hi: params.titleHi, en: params.titleEn },
      subtitle: { hi: params.msgHi, en: params.msgEn },
      actionLabel: { hi: 'अवलोकन करें', en: 'Inspect' },
      href: params.hrefByRole?.sarpanch ?? '/sarpanch/attendance',
      tone: 'blue',
      isRead: false,
    });
  }
}

export function countActiveMatesInPanchayat(panchayatId: string): number {
  const users = getIdentityMockDb().users;
  const activeMates = users.filter(
    (u) => u.panchayatId === panchayatId && u.role === USER_ROLES.MATE && u.status === 'ACTIVE',
  );
  return Math.max(activeMates.length, 1);
}
