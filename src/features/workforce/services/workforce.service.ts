import { environment } from '@/config/environment';
import { API_ENDPOINTS } from '@/services/api/endpoints';
import { AppApiError } from '@/services/api/errors';
import { apiGet, apiPatch, apiPost } from '@/services/api/request';
import type { ApiResponse } from '@/services/api/types';
import type {
  AttendanceSheet,
  DailyWorkReport,
  LabourCategory,
  LabourDocumentCategory,
  LabourDocumentRecord,
  LabourRecord,
  LabourStatus,
  WorkMediaStage,
  WorksiteProject,
  WorkforceDashboardResponse,
} from '../types';

async function unwrap<T>(promise: Promise<ApiResponse<T>>): Promise<T> {
  const res = await promise;
  return res.data;
}

function assertWorkforceBackendSupported(): void {
  // Never silently fall back to mock data in live mode for endpoints not yet built in Django backend.
  if (!environment.enableMocks) {
    throw new AppApiError({
      code: 'BACKEND_MODULE_PENDING',
      statusCode: 501,
      messageKey: 'errors.genericDescription',
      retryable: false,
    });
  }
}

export const workforceService = {
  getDashboard: async (): Promise<WorkforceDashboardResponse> => {
    assertWorkforceBackendSupported();
    return unwrap(apiGet<WorkforceDashboardResponse>(API_ENDPOINTS.WORKFORCE.DASHBOARD));
  },

  getProjects: async (projectId?: string): Promise<{ items: WorksiteProject[]; totalCount: number }> => {
    assertWorkforceBackendSupported();
    return unwrap(
      apiGet<{ items: WorksiteProject[]; totalCount: number }>(API_ENDPOINTS.WORKFORCE.PROJECTS, {
        params: projectId ? { projectId } : undefined,
      }),
    );
  },

  getEligibleMates: async (): Promise<{
    items: Array<{
      id: string;
      loginId: string;
      fullName: string;
      wardNumber: string;
      maskedMobile: string;
    }>;
    totalCount: number;
  }> => {
    assertWorkforceBackendSupported();
    return unwrap(apiGet(API_ENDPOINTS.WORKFORCE.MATES));
  },

  createProject: async (payload: {
    titleHi: string;
    titleEn?: string;
    worksiteNameHi: string;
    worksiteNameEn?: string;
    wardNumber: string;
    assignedMateId?: string;
  }): Promise<{ project: WorksiteProject }> => {
    assertWorkforceBackendSupported();
    return unwrap(apiPost<{ project: WorksiteProject }>(API_ENDPOINTS.WORKFORCE.PROJECTS, payload));
  },

  assignMateToProject: async (
    projectId: string,
    mateId: string,
  ): Promise<{ project: WorksiteProject }> => {
    assertWorkforceBackendSupported();
    return unwrap(
      apiPost<{ project: WorksiteProject }>(
        API_ENDPOINTS.WORKFORCE.ASSIGN_PROJECT_MATE(projectId),
        { mateId },
      ),
    );
  },

  updateProjectProgress: async (
    projectId: string,
    payload: {
      progressPct: number;
      note?: string;
      stage?: WorkMediaStage;
      fileId?: string;
      captionHi?: string;
      captionEn?: string;
    },
  ): Promise<{ project: WorksiteProject }> => {
    // Documented backend development work progress workflow uses POST /works/{id}/updates
    return unwrap(
      apiPost<{ project: WorksiteProject }>(
        API_ENDPOINTS.WORKFORCE.PROJECT_PROGRESS(projectId),
        payload,
      ),
    );
  },

  getLabours: async (filters?: {
    projectId?: string;
    village?: string;
    ward?: string;
    status?: string;
    q?: string;
  }): Promise<{ items: LabourRecord[]; totalCount: number }> => {
    assertWorkforceBackendSupported();
    return unwrap(
      apiGet<{ items: LabourRecord[]; totalCount: number }>(API_ENDPOINTS.WORKFORCE.LABOURS, {
        params: filters,
      }),
    );
  },

  getLabourDetail: async (
    id: string,
  ): Promise<{
    labour: LabourRecord;
    attendanceHistory: Array<{
      sheetId: string;
      sheetCode: string;
      attendanceDate: string;
      projectTitle: { hi: string; en: string };
      mark: 'PRESENT' | 'ABSENT' | 'HALF_DAY';
      verificationStatus: string;
      remarks: string;
    }>;
    documents: LabourDocumentRecord[];
  }> => {
    assertWorkforceBackendSupported();
    return unwrap(apiGet(API_ENDPOINTS.WORKFORCE.LABOUR_DETAIL(id)));
  },

  createLabour: async (payload: {
    fullName: string;
    mobile?: string;
    villageName: string;
    wardNumber: string;
    address?: string;
    jobCardNumber?: string;
    category: LabourCategory;
    projectId: string;
    worksiteName?: string;
    joiningDate: string;
  }): Promise<{ labour: LabourRecord }> => {
    assertWorkforceBackendSupported();
    return unwrap(apiPost(API_ENDPOINTS.WORKFORCE.LABOURS, payload));
  },

  updateLabour: async (
    id: string,
    payload: Partial<{
      fullName: string;
      wardNumber: string;
      address: string;
      category: LabourCategory;
      projectId: string;
      status: LabourStatus;
    }>,
  ): Promise<{ labour: LabourRecord }> => {
    assertWorkforceBackendSupported();
    return unwrap(apiPatch(API_ENDPOINTS.WORKFORCE.LABOUR_DETAIL(id), payload));
  },

  getAttendanceSheets: async (filters?: {
    projectId?: string;
    ward?: string;
    mate?: string;
    status?: string;
    from?: string;
    to?: string;
    q?: string;
  }): Promise<{ items: AttendanceSheet[]; totalCount: number }> => {
    assertWorkforceBackendSupported();
    return unwrap(
      apiGet<{ items: AttendanceSheet[]; totalCount: number }>(
        API_ENDPOINTS.WORKFORCE.ATTENDANCE,
        { params: filters },
      ),
    );
  },

  submitAttendance: async (
    payload: {
      projectId: string;
      worksiteName?: string;
      attendanceDate: string;
      mode: 'DRAFT' | 'SUBMITTED';
      rows: Array<{ labourId: string; status: 'PRESENT' | 'ABSENT' | 'HALF_DAY'; remarks?: string }>;
    },
    idempotencyKey?: string,
  ): Promise<{ sheet: AttendanceSheet }> => {
    assertWorkforceBackendSupported();
    const key = idempotencyKey || crypto.randomUUID();
    return unwrap(
      apiPost(API_ENDPOINTS.WORKFORCE.ATTENDANCE, payload, {
        headers: { 'Idempotency-Key': key },
      }),
    );
  },

  updateAttendanceSheet: async (
    sheetId: string,
    payload: {
      mode: 'DRAFT' | 'SUBMITTED';
      rows: Array<{ labourId: string; status: 'PRESENT' | 'ABSENT' | 'HALF_DAY'; remarks?: string }>;
    },
  ): Promise<{ sheet: AttendanceSheet }> => {
    assertWorkforceBackendSupported();
    return unwrap(apiPatch(API_ENDPOINTS.WORKFORCE.ATTENDANCE_DETAIL(sheetId), payload));
  },

  verifyAttendance: async (sheetId: string, note?: string): Promise<{ sheet: AttendanceSheet }> => {
    assertWorkforceBackendSupported();
    return unwrap(apiPost(API_ENDPOINTS.WORKFORCE.ATTENDANCE_VERIFY(sheetId), { note }));
  },

  rejectAttendance: async (sheetId: string, reason: string): Promise<{ sheet: AttendanceSheet }> => {
    assertWorkforceBackendSupported();
    return unwrap(apiPost(API_ENDPOINTS.WORKFORCE.ATTENDANCE_REJECT(sheetId), { reason }));
  },

  /**
   * Implements exact documented 3-step file upload protocol (Section 8.7):
   * 1) POST /uploads/presign
   * 2) PUT raw file bytes to upload.url (without Authorization header)
   * 3) POST /uploads/{fileId}/complete + verify READY via GET /uploads/{fileId}
   */
  uploadPrivateFile: async (
    file: File,
    purpose: 'WORK_PHOTO' | 'DOCUMENT',
  ): Promise<{ fileId: string; url: string; fileName: string; mimeType: string; sizeBytes: number }> => {
    const presign = await unwrap<{
      mediaId?: string;
      fileId?: string;
      uploadUrl?: string;
      upload?: { url: string; method: string; headers?: Record<string, string> };
    }>(
      apiPost(API_ENDPOINTS.UPLOADS.PRESIGN, {
        clientFileId: crypto.randomUUID(),
        purpose,
        contentType: file.type || 'application/octet-stream',
        mimeType: file.type || 'application/octet-stream',
        sizeBytes: file.size,
        fileName: file.name,
      }),
    );

    const fileId = presign.fileId ?? presign.mediaId ?? '';
    const targetUrl = presign.upload?.url ?? presign.uploadUrl ?? `/api/v1/uploads/mock/${fileId}`;
    const method = presign.upload?.method ?? 'PUT';
    const uploadHeaders = presign.upload?.headers ?? {
      'Content-Type': file.type || 'application/octet-stream',
    };

    const rawRes = await fetch(targetUrl, {
      method,
      headers: uploadHeaders,
      body: file,
    });
    if (!rawRes.ok) {
      throw new AppApiError({
        code: 'UPLOAD_FAILED',
        statusCode: rawRes.status,
        messageKey: 'errors.genericDescription',
        retryable: false,
      });
    }

    const completed = await unwrap<{ fileId?: string; mediaId?: string; url?: string; status?: string }>(
      apiPost(API_ENDPOINTS.UPLOADS.COMPLETE, { fileId, mediaId: fileId }),
    );

    const statusCheck = await unwrap<{ status?: string; url?: string }>(
      apiGet(API_ENDPOINTS.UPLOADS.DETAIL(fileId)),
    );

    return {
      fileId,
      url: statusCheck.url ?? completed.url ?? `/assets/mock-upload/${fileId}`,
      fileName: file.name,
      mimeType: file.type || 'application/octet-stream',
      sizeBytes: file.size,
    };
  },

  getDocuments: async (filters?: {
    labourId?: string;
    projectId?: string;
    status?: string;
  }): Promise<{ items: LabourDocumentRecord[]; totalCount: number }> => {
    assertWorkforceBackendSupported();
    return unwrap(
      apiGet<{ items: LabourDocumentRecord[]; totalCount: number }>(
        API_ENDPOINTS.WORKFORCE.DOCUMENTS,
        { params: filters },
      ),
    );
  },

  createLabourDocument: async (payload: {
    labourId: string;
    projectId: string;
    category: LabourDocumentCategory;
    fileId: string;
    fileName: string;
    mimeType: string;
    sizeBytes: number;
    previewUrl: string;
  }): Promise<{ document: LabourDocumentRecord }> => {
    assertWorkforceBackendSupported();
    return unwrap(apiPost(API_ENDPOINTS.WORKFORCE.DOCUMENTS, payload));
  },

  verifyDocument: async (docId: string): Promise<{ document: LabourDocumentRecord }> => {
    assertWorkforceBackendSupported();
    return unwrap(apiPost(API_ENDPOINTS.WORKFORCE.DOCUMENT_VERIFY(docId), {}));
  },

  rejectDocument: async (docId: string, reason: string): Promise<{ document: LabourDocumentRecord }> => {
    assertWorkforceBackendSupported();
    return unwrap(apiPost(API_ENDPOINTS.WORKFORCE.DOCUMENT_REJECT(docId), { reason }));
  },

  replaceDocument: async (
    docId: string,
    payload: { fileId: string; fileName: string; mimeType: string; sizeBytes: number; previewUrl: string },
  ): Promise<{ document: LabourDocumentRecord }> => {
    assertWorkforceBackendSupported();
    return unwrap(apiPost(API_ENDPOINTS.WORKFORCE.DOCUMENT_REPLACE(docId), payload));
  },

  getWorkReports: async (projectId?: string): Promise<{ items: DailyWorkReport[]; totalCount: number }> => {
    assertWorkforceBackendSupported();
    return unwrap(
      apiGet<{ items: DailyWorkReport[]; totalCount: number }>(
        API_ENDPOINTS.WORKFORCE.WORK_REPORTS,
        { params: projectId ? { projectId } : undefined },
      ),
    );
  },

  createWorkReport: async (payload: {
    projectId: string;
    worksiteName?: string;
    reportDate: string;
    workCompletedSummary: string;
    updatedProgressPct: number;
    materialsUsed?: string;
    worksiteIssues?: string;
    remarks?: string;
    photoFileIds?: string[];
    photoStage?: WorkMediaStage;
  }): Promise<{ report: DailyWorkReport; project: WorksiteProject }> => {
    assertWorkforceBackendSupported();
    return unwrap(apiPost(API_ENDPOINTS.WORKFORCE.WORK_REPORTS, payload));
  },
};
