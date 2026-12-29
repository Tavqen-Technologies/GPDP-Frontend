import { http } from 'msw';
import {
  countActiveMatesInPanchayat,
  emitCrossRoleWorkforceEvent,
  getTodayKolkataDate,
  getWorkforceMockDb,
  nextWorkforceCode,
  persistWorkforceMockDb,
  syncWorkProgressAcrossDbs,
} from '@/mocks/data/workforce-db';
import { getIdentityMockDb, resolveAuthenticatedActor } from '@/mocks/data/users';
import { resolveRequestUser } from '@/mocks/data/mock-db';
import { applySimulationMode, resolveSimulationMode } from '@/mocks/fixtures/simulation';
import { isPermissionActiveInAdminMatrix } from '@/features/portals/data/cross-role-mock-db';
import type {
  AttendanceMark,
  AttendanceRowEntry,
  AttendanceSheet,
  DailyWorkReport,
  LabourCategory,
  LabourDocumentCategory,
  LabourDocumentRecord,
  LabourRecord,
  WorkMediaStage,
  WorksiteProject,
} from '@/features/workforce/types';
import { apiPattern, getParamId, getRouteParam, jsonError, jsonOk } from '@/mocks/utils/mock-helpers';
import { API_ENDPOINTS } from '@/services/api/endpoints';
import { getCanonicalRolePermissions } from '@/utils/authorization';
import { maskMobile } from '@/utils/mask-mobile';
import { PERMISSIONS, USER_ROLES, type Permission, type User } from '@/types';

const ALLOWED_STAFF_WORKFORCE_ROLES = new Set<string>([
  USER_ROLES.MATE,
  USER_ROLES.GRS,
  USER_ROLES.SACHIV,
  USER_ROLES.SARPANCH,
  USER_ROLES.UP_SARPANCH,
  USER_ROLES.SAHAYAK_SACHIV,
  USER_ROLES.TAVQEN_ADMIN,
]);

function resolveWorkforceActor(request: Request): { user?: User; errorResponse?: Response } {
  const auth = resolveAuthenticatedActor(request);
  if (auth.user && !auth.errorStatus) {
    if (!ALLOWED_STAFF_WORKFORCE_ROLES.has(auth.user.role)) {
      return { errorResponse: jsonError(403, 'FORBIDDEN', 'errors.api.forbidden') };
    }
    return { user: auth.user };
  }

  const fallback = resolveRequestUser(request);
  if (fallback) {
    if (!ALLOWED_STAFF_WORKFORCE_ROLES.has(fallback.role)) {
      return { errorResponse: jsonError(403, 'FORBIDDEN', 'errors.api.forbidden') };
    }
    return { user: fallback as unknown as User };
  }

  return {
    errorResponse: jsonError(
      auth.errorStatus ?? 401,
      auth.errorStatus === 403 ? 'FORBIDDEN' : 'UNAUTHORIZED',
      auth.errorKey ?? 'errors.api.unauthorized',
    ),
  };
}

function actorHasPermission(actor: User, permission: Permission): boolean {
  const roleAllowed = getCanonicalRolePermissions(actor.role).includes(permission);
  const explicitAllowed = Array.isArray(actor.permissions) && actor.permissions.includes(permission);
  if (!roleAllowed && !explicitAllowed) {
    return false;
  }
  return isPermissionActiveInAdminMatrix(actor.role, permission);
}

function resolvePanchayatHeader(request: Request, actor: User): string {
  return (request.headers.get('X-Panchayat-ID') ?? actor.panchayatId ?? 'GP-001').trim() || 'GP-001';
}

function isMateAssignedToProject(actor: User, project: WorksiteProject): boolean {
  if (actor.role !== USER_ROLES.MATE) {
    return true;
  }
  return project.assignedMateId === actor.id;
}

function serializeLabourForActor(labour: LabourRecord, actor: User): LabourRecord {
  const canSeeFullMobile =
    actor.role === USER_ROLES.MATE ||
    actor.role === USER_ROLES.GRS ||
    actorHasPermission(actor, PERMISSIONS.LABOUR_MANAGE);
  return {
    ...labour,
    mobile: canSeeFullMobile ? labour.mobile : labour.maskedMobile,
  };
}

function isValidAttendanceMark(value: string): value is AttendanceMark {
  return value === 'PRESENT' || value === 'ABSENT' || value === 'HALF_DAY';
}

export const workforceHandlers = [
  /**
   * Presigned File Status & Secure Private URL lookup (matches Section 8.7 & 11)
   */
  http.get(apiPattern('/uploads/:id'), async ({ params, request }) => {
    const auth = resolveWorkforceActor(request);
    if (auth.errorResponse) return auth.errorResponse;
    const id = getParamId(params);
    const db = getWorkforceMockDb();
    const file = db.filesById[id];
    if (!file) {
      return jsonOk({ fileId: id, id, status: 'READY', url: `/assets/mock-upload/${id}` });
    }
    return jsonOk({
      fileId: file.id,
      id: file.id,
      fileName: file.fileName,
      contentType: file.mimeType,
      sizeBytes: file.sizeBytes,
      status: file.status,
      url: file.previewUrl,
    });
  }),

  http.get(apiPattern('/files/:fileId/url'), async ({ params, request }) => {
    const auth = resolveWorkforceActor(request);
    if (auth.errorResponse) return auth.errorResponse;
    const fileId = getRouteParam(params, 'fileId', 0);
    const db = getWorkforceMockDb();
    const file = db.filesById[fileId];
    return jsonOk({
      fileId,
      url: file?.previewUrl ?? `/assets/mock-upload/${fileId}`,
      expiresInSeconds: 300,
    });
  }),

  /**
   * Unified Workforce Dashboard Summary (Single Optimized Request for Mate / GRS / Sachiv / Sarpanch)
   */
  http.get(apiPattern(API_ENDPOINTS.WORKFORCE.DASHBOARD), async ({ request }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;

    const auth = resolveWorkforceActor(request);
    if (auth.errorResponse || !auth.user) return auth.errorResponse!;
    const actor = auth.user;
    const panchayatId = resolvePanchayatHeader(request, actor);
    const db = getWorkforceMockDb();
    const todayIst = getTodayKolkataDate();

    const scopedProjects = db.projects.filter(
      (p) => p.panchayatId === panchayatId && isMateAssignedToProject(actor, p),
    );
    const allowedProjectIds = new Set(scopedProjects.map((p) => p.id));

    const scopedLabours = db.labours
      .filter((l) => l.panchayatId === panchayatId && allowedProjectIds.has(l.projectId))
      .map((l) => serializeLabourForActor(l, actor));

    const scopedSheets = db.attendanceSheets.filter(
      (s) => s.panchayatId === panchayatId && allowedProjectIds.has(s.projectId),
    );

    const scopedDocs = db.documents.filter(
      (d) => d.panchayatId === panchayatId && allowedProjectIds.has(d.projectId),
    );

    const scopedReports = db.workReports.filter(
      (r) => r.panchayatId === panchayatId && allowedProjectIds.has(r.projectId),
    );

    const todaySheets = scopedSheets.filter((s) => s.attendanceDate === todayIst);
    const todayActiveSheets = todaySheets.filter((s) => s.status !== 'REJECTED');
    const latestSheetsForToday = todayActiveSheets.length > 0 ? todayActiveSheets : scopedSheets.slice(0, 1);

    const todayPresentCount = todayActiveSheets.reduce((acc, s) => acc + s.presentCount, 0);
    const todayAbsentCount = todayActiveSheets.reduce((acc, s) => acc + s.absentCount, 0);
    const todayHalfDayCount = todayActiveSheets.reduce((acc, s) => acc + s.halfDayCount, 0);

    const activeProjects = scopedProjects.filter(
      (p) => p.status === 'IN_PROGRESS' || p.status === 'APPROVED',
    );
    const reportedTodayProjectIds = new Set(
      scopedReports.filter((r) => r.reportDate === todayIst).map((r) => r.projectId),
    );
    const pendingWorkReportsCount = activeProjects.filter((p) => !reportedTodayProjectIds.has(p.id)).length;

    return jsonOk({
      stats: {
        todayDateIst: todayIst,
        totalAssignedProjects: scopedProjects.length,
        activeProjects: activeProjects.length,
        completedProjects: scopedProjects.filter((p) => p.status === 'COMPLETED').length,
        totalRegisteredLabours: scopedLabours.length,
        todayPresentCount: todayActiveSheets.length > 0 ? todayPresentCount : 0,
        todayAbsentCount: todayActiveSheets.length > 0 ? todayAbsentCount : 0,
        todayHalfDayCount: todayActiveSheets.length > 0 ? todayHalfDayCount : 0,
        pendingAttendanceCount:
          scopedSheets.filter((s) => s.status === 'DRAFT').length +
          scopedSheets.filter((s) => s.status === 'SUBMITTED').length,
        submittedAttendanceCount: scopedSheets.filter((s) => s.status === 'SUBMITTED').length,
        verifiedAttendanceCount: scopedSheets.filter((s) => s.status === 'VERIFIED').length,
        rejectedAttendanceCount: scopedSheets.filter((s) => s.status === 'REJECTED').length,
        pendingDocumentsCount: scopedDocs.filter((d) => d.status === 'PENDING_VERIFICATION').length,
        verifiedDocumentsCount: scopedDocs.filter((d) => d.status === 'VERIFIED').length,
        pendingWorkReportsCount,
        totalWorkReportsCount: scopedReports.length,
        totalMatesCount: countActiveMatesInPanchayat(panchayatId),
      },
      projects: scopedProjects,
      recentAttendance: latestSheetsForToday.length > 0 ? scopedSheets.slice(0, 6) : scopedSheets.slice(0, 6),
      recentLabours: scopedLabours.slice(0, 6),
      recentWorkReports: scopedReports.slice(0, 6),
      pendingDocuments: scopedDocs.slice(0, 6),
      permissions: {
        canManageLabours: actorHasPermission(actor, PERMISSIONS.LABOUR_MANAGE),
        canMarkAttendance: actorHasPermission(actor, PERMISSIONS.ATTENDANCE_MARK),
        canVerifyAttendance: actorHasPermission(actor, PERMISSIONS.ATTENDANCE_VERIFY),
        canUploadDocuments: actorHasPermission(actor, PERMISSIONS.LABOUR_DOCUMENT_UPLOAD),
        canVerifyDocuments: actorHasPermission(actor, PERMISSIONS.LABOUR_DOCUMENT_VERIFY),
        canSubmitWorkReport: actorHasPermission(actor, PERMISSIONS.WORK_REPORT_CREATE),
      },
    });
  }),

  /**
   * Assigned Development Works / Worksites + Progress Update
   */
  http.get(apiPattern(API_ENDPOINTS.WORKFORCE.PROJECTS), async ({ request }) => {
    const auth = resolveWorkforceActor(request);
    if (auth.errorResponse || !auth.user) return auth.errorResponse!;
    const actor = auth.user;
    const panchayatId = resolvePanchayatHeader(request, actor);
    const db = getWorkforceMockDb();
    const url = new URL(request.url);
    const requestedId = url.searchParams.get('projectId');

    if (requestedId) {
      const target = db.projects.find((p) => p.id === requestedId && p.panchayatId === panchayatId);
      if (!target) return jsonError(404, 'NOT_FOUND', 'errors.api.notFound');
      if (!isMateAssignedToProject(actor, target)) {
        return jsonError(403, 'FORBIDDEN', 'errors.api.forbidden');
      }
      return jsonOk({ items: [target], totalCount: 1 });
    }

    const items = db.projects.filter(
      (p) => p.panchayatId === panchayatId && isMateAssignedToProject(actor, p),
    );
    return jsonOk({ items, totalCount: items.length });
  }),

  http.get(apiPattern(API_ENDPOINTS.WORKFORCE.MATES), async ({ request }) => {
    const auth = resolveWorkforceActor(request);
    if (auth.errorResponse || !auth.user) return auth.errorResponse!;
    const actor = auth.user;

    const allowedAssignRoles = new Set<string>([
      USER_ROLES.GRS,
      USER_ROLES.SACHIV,
      USER_ROLES.SARPANCH,
      USER_ROLES.TAVQEN_ADMIN,
    ]);
    if (!allowedAssignRoles.has(actor.role)) {
      return jsonError(403, 'FORBIDDEN', 'errors.api.forbidden');
    }

    const panchayatId = resolvePanchayatHeader(request, actor);
    const identityDb = getIdentityMockDb();
    const mates = identityDb.users
      .filter(
        (u) =>
          u.role === USER_ROLES.MATE &&
          u.panchayatId === panchayatId &&
          u.status === 'ACTIVE',
      )
      .map((u) => ({
        id: u.id,
        loginId: u.loginId,
        fullName: u.fullName,
        wardNumber: u.wardNumber ?? 'ALL',
        maskedMobile: u.maskedMobile ?? '',
      }));

    return jsonOk({ items: mates, totalCount: mates.length });
  }),

  http.post(apiPattern(API_ENDPOINTS.WORKFORCE.PROJECTS), async ({ request }) => {
    const auth = resolveWorkforceActor(request);
    if (auth.errorResponse || !auth.user) return auth.errorResponse!;
    const actor = auth.user;

    const allowedCreateRoles = new Set<string>([
      USER_ROLES.GRS,
      USER_ROLES.SACHIV,
      USER_ROLES.SARPANCH,
      USER_ROLES.TAVQEN_ADMIN,
    ]);
    if (!allowedCreateRoles.has(actor.role)) {
      return jsonError(403, 'FORBIDDEN', 'errors.api.forbidden');
    }

    const body = (await request.json().catch(() => ({}))) as {
      titleHi?: string;
      titleEn?: string;
      worksiteNameHi?: string;
      worksiteNameEn?: string;
      wardNumber?: string;
      categoryHi?: string;
      categoryEn?: string;
      assignedMateId?: string;
    };

    const titleHi = (body.titleHi ?? '').trim();
    const worksiteNameHi = (body.worksiteNameHi ?? '').trim();
    const wardNumber = (body.wardNumber ?? '').trim().padStart(2, '0');
    if (titleHi.length < 3 || worksiteNameHi.length < 3 || !/^\d{2}$/.test(wardNumber)) {
      return jsonError(422, 'VALIDATION_ERROR', 'errors.api.validation');
    }

    const panchayatId = resolvePanchayatHeader(request, actor);
    const identityDb = getIdentityMockDb();
    let assignedMateId = '';
    let assignedMateName = 'Unassigned';

    if (body.assignedMateId?.trim()) {
      const mate = identityDb.users.find(
        (u) =>
          u.id === body.assignedMateId!.trim() &&
          u.role === USER_ROLES.MATE &&
          u.panchayatId === panchayatId &&
          u.status === 'ACTIVE',
      );
      if (!mate) {
        return jsonError(404, 'NOT_FOUND', 'errors.api.notFound');
      }
      assignedMateId = mate.id;
      assignedMateName = mate.fullName;
    }

    const db = getWorkforceMockDb();
    const nowIso = new Date().toISOString();
    const seq = db.projects.length + 1;
    const workCode = `WRK-2026-27-${String(seq).padStart(4, '0')}`;
    const newProject: WorksiteProject = {
      id: `wrk-${Date.now()}`,
      workCode,
      panchayatId,
      title: { hi: titleHi, en: (body.titleEn ?? titleHi).trim() },
      worksiteName: { hi: worksiteNameHi, en: (body.worksiteNameEn ?? worksiteNameHi).trim() },
      villageName: { hi: actor.panchayatName ?? 'उमरवाड़ा', en: actor.panchayatName ?? 'Umarwada' },
      wardNumber,
      category: { hi: body.categoryHi?.trim() || 'विकास कार्य', en: body.categoryEn?.trim() || 'Development Work' },
      status: 'IN_PROGRESS',
      progressPct: 0,
      isPublished: true,
      assignedMateId,
      assignedMateName,
      assignedGrsId: actor.role === USER_ROLES.GRS ? actor.id : '',
      startDate: getTodayKolkataDate(),
      targetDate: '2026-09-30',
      updatedAt: nowIso,
      media: [],
    };

    db.projects.unshift(newProject);
    await persistWorkforceMockDb();

    if (assignedMateId) {
      emitCrossRoleWorkforceEvent({
        actorId: actor.id,
        actorLoginId: actor.loginId,
        actorName: actor.fullName,
        actorRole: actor.role,
        panchayatId,
        action: 'WORKSITE_CREATED',
        entityId: newProject.id,
        details: `Created worksite ${workCode} and assigned Mate ${assignedMateName}`,
        notifyRoles: ['mate', 'grs', 'sachiv'],
        titleHi: `नया कार्यस्थल आवंटित: ${workCode}`,
        titleEn: `New Worksite Assigned: ${workCode}`,
        msgHi: `${titleHi} (${assignedMateName})`,
        msgEn: `${newProject.title.en} (${assignedMateName})`,
        hrefByRole: { mate: '/mate/works', grs: '/grs/works', sachiv: '/sachiv/works' },
      });
    }

    return jsonOk({ project: newProject }, 201);
  }),

  http.post(apiPattern('/workforce/projects/:id/assign-mate'), async ({ params, request }) => {
    const auth = resolveWorkforceActor(request);
    if (auth.errorResponse || !auth.user) return auth.errorResponse!;
    const actor = auth.user;

    const allowedAssignRoles = new Set<string>([
      USER_ROLES.GRS,
      USER_ROLES.SACHIV,
      USER_ROLES.SARPANCH,
      USER_ROLES.TAVQEN_ADMIN,
    ]);
    if (!allowedAssignRoles.has(actor.role)) {
      return jsonError(403, 'FORBIDDEN', 'errors.api.forbidden');
    }

    const projectId = getParamId(params);
    const panchayatId = resolvePanchayatHeader(request, actor);
    const db = getWorkforceMockDb();
    const project = db.projects.find((p) => p.id === projectId && p.panchayatId === panchayatId);
    if (!project) return jsonError(404, 'NOT_FOUND', 'errors.api.notFound');

    const body = (await request.json().catch(() => ({}))) as { mateId?: string };
    const mateId = (body.mateId ?? '').trim();
    if (!mateId) {
      return jsonError(422, 'VALIDATION_ERROR', 'errors.api.validation', {
        mateId: ['validation.required'],
      });
    }

    const identityDb = getIdentityMockDb();
    const mate = identityDb.users.find(
      (u) =>
        u.id === mateId &&
        u.role === USER_ROLES.MATE &&
        u.panchayatId === panchayatId &&
        u.status === 'ACTIVE',
    );
    if (!mate) {
      return jsonError(404, 'NOT_FOUND', 'errors.api.notFound');
    }

    project.assignedMateId = mate.id;
    project.assignedMateName = mate.fullName;
    project.updatedAt = new Date().toISOString();

    await persistWorkforceMockDb();
    emitCrossRoleWorkforceEvent({
      actorId: actor.id,
      actorLoginId: actor.loginId,
      actorName: actor.fullName,
      actorRole: actor.role,
      panchayatId,
      action: 'WORKSITE_MATE_ASSIGNED',
      entityId: project.id,
      details: `Assigned Mate ${mate.fullName} (${mate.loginId}) to ${project.workCode}`,
      notifyRoles: ['mate', 'grs', 'sachiv'],
      titleHi: `कार्यस्थल मेट आवंटन अद्यतन: ${project.workCode}`,
      titleEn: `Worksite Mate Assigned: ${project.workCode}`,
      msgHi: `${project.title.hi} → ${mate.fullName}`,
      msgEn: `${project.title.en} → ${mate.fullName}`,
      hrefByRole: { mate: '/mate/works', grs: '/grs/works', sachiv: '/sachiv/works' },
    });

    return jsonOk({ project });
  }),

  http.post(apiPattern('/workforce/projects/:id/progress'), async ({ params, request }) => {
    const auth = resolveWorkforceActor(request);
    if (auth.errorResponse || !auth.user) return auth.errorResponse!;
    const actor = auth.user;
    if (!actorHasPermission(actor, PERMISSIONS.PROJECT_UPDATE)) {
      return jsonError(403, 'FORBIDDEN', 'errors.api.forbidden');
    }

    const projectId = getParamId(params);
    const panchayatId = resolvePanchayatHeader(request, actor);
    const db = getWorkforceMockDb();
    const project = db.projects.find((p) => p.id === projectId && p.panchayatId === panchayatId);
    if (!project) return jsonError(404, 'NOT_FOUND', 'errors.api.notFound');
    if (!isMateAssignedToProject(actor, project)) {
      return jsonError(403, 'FORBIDDEN', 'errors.api.forbidden');
    }

    if (project.status !== 'APPROVED' && project.status !== 'IN_PROGRESS' && project.status !== 'ON_HOLD') {
      return jsonError(422, 'INVALID_STATE', 'errors.api.validation');
    }

    const body = (await request.json().catch(() => ({}))) as {
      progressPct?: number;
      note?: string;
      stage?: WorkMediaStage;
      fileId?: string;
      captionHi?: string;
      captionEn?: string;
    };

    const nextProgress = Number(body.progressPct ?? project.progressPct);
    if (Number.isNaN(nextProgress) || nextProgress < 0 || nextProgress > 100) {
      return jsonError(422, 'VALIDATION_ERROR', 'errors.api.validation');
    }

    const stage: WorkMediaStage = body.stage ?? 'DURING';
    const hasAfterAlready = project.media.some((m) => m.stage === 'AFTER');
    const uploadingAfterNow = Boolean(body.fileId) && stage === 'AFTER';
    if (nextProgress === 100 && !hasAfterAlready && !uploadingAfterNow) {
      return jsonError(422, 'AFTER_PHOTO_REQUIRED', 'errors.api.validation', {
        stage: ['Completion (100%) requires an AFTER stage worksite photograph.'],
      });
    }

    const note = (body.note ?? '').trim();
    if (nextProgress < project.progressPct && note.length < 3) {
      return jsonError(422, 'VALIDATION_ERROR', 'errors.api.validation');
    }

    let uploadedUrl: string | undefined;
    if (body.fileId) {
      const storedFile = db.filesById[body.fileId];
      uploadedUrl = storedFile?.previewUrl ?? `/assets/mock-upload/${body.fileId}`;
      project.media.unshift({
        id: `wmed-${Date.now()}`,
        fileId: body.fileId,
        stage,
        caption: {
          hi: (body.captionHi ?? note) || project.title.hi,
          en: (body.captionEn ?? note) || project.title.en,
        },
        url: uploadedUrl,
        uploadedBy: actor.id,
        uploadedByName: actor.fullName,
        uploadedAt: new Date().toISOString(),
        isPublished: project.isPublished,
      });
    }

    project.progressPct = nextProgress;
    project.status = nextProgress === 100 ? 'COMPLETED' : 'IN_PROGRESS';
    if (nextProgress === 100) {
      project.actualEndDate = getTodayKolkataDate();
    }
    project.updatedAt = new Date().toISOString();

    syncWorkProgressAcrossDbs({
      projectId: project.id,
      progressPct: nextProgress,
      note,
      stage,
      photoUrl: uploadedUrl,
      actorName: actor.fullName,
    });

    emitCrossRoleWorkforceEvent({
      actorId: actor.id,
      actorName: actor.fullName,
      actorRole: actor.role,
      panchayatId,
      action: 'WORK_PROGRESS_UPDATED',
      entityId: project.workCode,
      details: `${project.workCode} progress updated to ${nextProgress}% by ${actor.fullName}`,
      notifyRoles: ['grs', 'sachiv'],
      notifySarpanch: true,
      titleHi: `कार्य प्रगति अपडेट: ${project.workCode} (${nextProgress}%)`,
      titleEn: `Work Progress Updated: ${project.workCode} (${nextProgress}%)`,
      msgHi: `${actor.fullName} ने प्रगति ${nextProgress}% दर्ज की। ${note}`,
      msgEn: `${actor.fullName} updated progress to ${nextProgress}%. ${note}`,
      hrefByRole: {
        grs: '/grs/progress',
        sachiv: '/sachiv/projects',
        sarpanch: '/sarpanch/worksite-monitoring',
      },
    });

    await persistWorkforceMockDb();
    return jsonOk({ project });
  }),

  /**
   * Labour Management Endpoints
   */
  http.get(apiPattern(API_ENDPOINTS.WORKFORCE.LABOURS), async ({ request }) => {
    const auth = resolveWorkforceActor(request);
    if (auth.errorResponse || !auth.user) return auth.errorResponse!;
    const actor = auth.user;
    if (!actorHasPermission(actor, PERMISSIONS.LABOUR_VIEW)) {
      return jsonError(403, 'FORBIDDEN', 'errors.api.forbidden');
    }

    const panchayatId = resolvePanchayatHeader(request, actor);
    const db = getWorkforceMockDb();
    const url = new URL(request.url);
    const projectId = url.searchParams.get('projectId');
    const village = url.searchParams.get('village');
    const ward = url.searchParams.get('ward');
    const status = url.searchParams.get('status');
    const q = (url.searchParams.get('q') ?? '').trim().toLowerCase();

    const allowedProjectIds = new Set(
      db.projects
        .filter((p) => p.panchayatId === panchayatId && isMateAssignedToProject(actor, p))
        .map((p) => p.id),
    );

    if (projectId && projectId !== 'ALL' && !allowedProjectIds.has(projectId)) {
      return jsonError(403, 'FORBIDDEN', 'errors.api.forbidden');
    }

    const items = db.labours
      .filter((l) => l.panchayatId === panchayatId && allowedProjectIds.has(l.projectId))
      .filter((l) => (!projectId || projectId === 'ALL' ? true : l.projectId === projectId))
      .filter((l) => (!village || village === 'ALL' ? true : l.villageName === village))
      .filter((l) => (!ward || ward === 'ALL' ? true : l.wardNumber === ward))
      .filter((l) => (!status || status === 'ALL' ? true : l.status === status))
      .filter((l) => {
        if (!q) return true;
        return `${l.labourCode} ${l.fullName} ${l.jobCardNumber} ${l.wardNumber} ${l.projectTitle.hi} ${l.projectTitle.en}`
          .toLowerCase()
          .includes(q);
      })
      .map((l) => serializeLabourForActor(l, actor));

    return jsonOk({ items, totalCount: items.length });
  }),

  http.get(apiPattern('/workforce/labours/:id'), async ({ params, request }) => {
    const auth = resolveWorkforceActor(request);
    if (auth.errorResponse || !auth.user) return auth.errorResponse!;
    const actor = auth.user;
    const id = getParamId(params);
    const panchayatId = resolvePanchayatHeader(request, actor);
    const db = getWorkforceMockDb();

    const labour = db.labours.find((l) => l.id === id && l.panchayatId === panchayatId);
    if (!labour) return jsonError(404, 'NOT_FOUND', 'errors.api.notFound');

    const project = db.projects.find((p) => p.id === labour.projectId);
    if (!project || !isMateAssignedToProject(actor, project)) {
      return jsonError(403, 'FORBIDDEN', 'errors.api.forbidden');
    }

    const attendanceHistory = db.attendanceSheets
      .filter((s) => s.rows.some((r) => r.labourId === labour.id))
      .map((s) => {
        const row = s.rows.find((r) => r.labourId === labour.id)!;
        return {
          sheetId: s.id,
          sheetCode: s.sheetCode,
          attendanceDate: s.attendanceDate,
          projectTitle: s.projectTitle,
          mark: row.status,
          verificationStatus: s.status,
          remarks: row.remarks,
        };
      });

    const documents = db.documents.filter((d) => d.labourId === labour.id);
    return jsonOk({
      labour: serializeLabourForActor(labour, actor),
      attendanceHistory,
      documents,
    });
  }),

  http.post(apiPattern(API_ENDPOINTS.WORKFORCE.LABOURS), async ({ request }) => {
    const auth = resolveWorkforceActor(request);
    if (auth.errorResponse || !auth.user) return auth.errorResponse!;
    const actor = auth.user;
    if (!actorHasPermission(actor, PERMISSIONS.LABOUR_MANAGE)) {
      return jsonError(403, 'FORBIDDEN', 'errors.api.forbidden');
    }

    const panchayatId = resolvePanchayatHeader(request, actor);
    const db = getWorkforceMockDb();
    const body = (await request.json().catch(() => ({}))) as {
      fullName?: string;
      mobile?: string;
      villageName?: string;
      wardNumber?: string;
      address?: string;
      jobCardNumber?: string;
      category?: LabourCategory;
      projectId?: string;
      worksiteName?: string;
      joiningDate?: string;
    };

    const fullName = (body.fullName ?? '').trim();
    const mobile = (body.mobile ?? '').replace(/\D/g, '');
    const jobCardNumber = (body.jobCardNumber ?? '').trim().toUpperCase();
    const projectId = (body.projectId ?? '').trim();

    if (fullName.length < 2 || !projectId) {
      return jsonError(422, 'VALIDATION_ERROR', 'errors.api.validation');
    }

    const project = db.projects.find((p) => p.id === projectId && p.panchayatId === panchayatId);
    if (!project) return jsonError(404, 'NOT_FOUND', 'errors.api.notFound');
    if (!isMateAssignedToProject(actor, project)) {
      return jsonError(403, 'FORBIDDEN', 'errors.api.forbidden');
    }

    // Duplicate prevention
    const duplicate = db.labours.find((l) => {
      if (l.panchayatId !== panchayatId) return false;
      if (jobCardNumber && l.jobCardNumber && l.jobCardNumber.toUpperCase() === jobCardNumber) {
        return true;
      }
      if (mobile.length === 10 && l.mobile === mobile && l.fullName.toLowerCase() === fullName.toLowerCase()) {
        return true;
      }
      return false;
    });

    if (duplicate) {
      return jsonError(409, 'DUPLICATE_LABOUR', 'errors.api.validation', {
        jobCardNumber: ['Duplicate labour registration with same job card or mobile/name detected.'],
      });
    }

    const nowIso = new Date().toISOString();
    const labourCode = nextWorkforceCode('labour', actor.panchayatCode ?? 'UMW001');
    const created: LabourRecord = {
      id: `lab-${Date.now()}-${Math.floor(Math.random() * 100)}`,
      labourCode,
      panchayatId,
      fullName,
      mobile: mobile || '',
      maskedMobile: mobile ? maskMobile(mobile) : 'Not shared',
      villageName: (body.villageName ?? project.villageName.en).trim() || 'Umarwada',
      wardNumber: (body.wardNumber ?? project.wardNumber).trim() || project.wardNumber,
      address: (body.address ?? '').trim(),
      jobCardNumber,
      category: body.category ?? 'UNSKILLED',
      projectId: project.id,
      projectTitle: project.title,
      worksiteName: body.worksiteName?.trim()
        ? { hi: body.worksiteName.trim(), en: body.worksiteName.trim() }
        : project.worksiteName,
      joiningDate: (body.joiningDate ?? getTodayKolkataDate()).trim(),
      status: 'ACTIVE',
      createdBy: actor.id,
      createdByName: actor.fullName,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    db.labours.unshift(created);
    emitCrossRoleWorkforceEvent({
      actorId: actor.id,
      actorName: actor.fullName,
      actorRole: actor.role,
      panchayatId,
      action: 'LABOUR_REGISTERED',
      entityId: created.labourCode,
      details: `${created.fullName} (${created.labourCode}) registered for ${project.workCode}`,
      notifyRoles: ['grs', 'sachiv'],
      notifySarpanch: true,
      titleHi: `नया श्रमिक पंजीकृत: ${created.fullName} (${created.labourCode})`,
      titleEn: `New Labour Registered: ${created.fullName} (${created.labourCode})`,
      msgHi: `${actor.fullName} ने ${project.workCode} हेतु श्रमिक जोड़ा।`,
      msgEn: `${actor.fullName} added worker for ${project.workCode}.`,
      hrefByRole: {
        grs: '/grs/labours',
        sachiv: '/sachiv/labours',
        sarpanch: '/sarpanch/labours',
      },
    });

    await persistWorkforceMockDb();
    return jsonOk({ labour: serializeLabourForActor(created, actor) }, 201);
  }),

  http.patch(apiPattern('/workforce/labours/:id'), async ({ params, request }) => {
    const auth = resolveWorkforceActor(request);
    if (auth.errorResponse || !auth.user) return auth.errorResponse!;
    const actor = auth.user;
    if (!actorHasPermission(actor, PERMISSIONS.LABOUR_MANAGE)) {
      return jsonError(403, 'FORBIDDEN', 'errors.api.forbidden');
    }

    const id = getParamId(params);
    const panchayatId = resolvePanchayatHeader(request, actor);
    const db = getWorkforceMockDb();
    const labour = db.labours.find((l) => l.id === id && l.panchayatId === panchayatId);
    if (!labour) return jsonError(404, 'NOT_FOUND', 'errors.api.notFound');

    const currentProject = db.projects.find((p) => p.id === labour.projectId);
    if (!currentProject || !isMateAssignedToProject(actor, currentProject)) {
      return jsonError(403, 'FORBIDDEN', 'errors.api.forbidden');
    }

    const body = (await request.json().catch(() => ({}))) as Partial<{
      fullName: string;
      wardNumber: string;
      address: string;
      category: LabourCategory;
      projectId: string;
      status: 'ACTIVE' | 'INACTIVE';
    }>;

    if (body.fullName?.trim()) labour.fullName = body.fullName.trim();
    if (body.wardNumber?.trim()) labour.wardNumber = body.wardNumber.trim();
    if (body.address !== undefined) labour.address = body.address.trim();
    if (body.category) labour.category = body.category;
    if (body.status === 'ACTIVE' || body.status === 'INACTIVE') labour.status = body.status;
    if (body.projectId && body.projectId !== labour.projectId) {
      const nextProj = db.projects.find((p) => p.id === body.projectId && p.panchayatId === panchayatId);
      if (!nextProj || !isMateAssignedToProject(actor, nextProj)) {
        return jsonError(403, 'FORBIDDEN', 'errors.api.forbidden');
      }
      labour.projectId = nextProj.id;
      labour.projectTitle = nextProj.title;
      labour.worksiteName = nextProj.worksiteName;
    }
    labour.updatedAt = new Date().toISOString();

    await persistWorkforceMockDb();
    return jsonOk({ labour: serializeLabourForActor(labour, actor) });
  }),

  /**
   * Daily Attendance List, Submit, Edit Draft, Verify & Reject
   */
  http.get(apiPattern(API_ENDPOINTS.WORKFORCE.ATTENDANCE), async ({ request }) => {
    const auth = resolveWorkforceActor(request);
    if (auth.errorResponse || !auth.user) return auth.errorResponse!;
    const actor = auth.user;
    if (!actorHasPermission(actor, PERMISSIONS.ATTENDANCE_VIEW)) {
      return jsonError(403, 'FORBIDDEN', 'errors.api.forbidden');
    }

    const panchayatId = resolvePanchayatHeader(request, actor);
    const db = getWorkforceMockDb();
    const url = new URL(request.url);
    const projectId = url.searchParams.get('projectId');
    const ward = url.searchParams.get('ward');
    const mateName = url.searchParams.get('mate');
    const status = url.searchParams.get('status');
    const fromDate = url.searchParams.get('from');
    const toDate = url.searchParams.get('to');
    const q = (url.searchParams.get('q') ?? '').trim().toLowerCase();

    const allowedProjectIds = new Set(
      db.projects
        .filter((p) => p.panchayatId === panchayatId && isMateAssignedToProject(actor, p))
        .map((p) => p.id),
    );

    const items = db.attendanceSheets
      .filter((s) => s.panchayatId === panchayatId && allowedProjectIds.has(s.projectId))
      .filter((s) => (!projectId || projectId === 'ALL' ? true : s.projectId === projectId))
      .filter((s) => (!ward || ward === 'ALL' ? true : s.wardNumber === ward))
      .filter((s) => (!mateName || mateName === 'ALL' ? true : s.mateName === mateName))
      .filter((s) => (!status || status === 'ALL' ? true : s.status === status))
      .filter((s) => (!fromDate ? true : s.attendanceDate >= fromDate))
      .filter((s) => (!toDate ? true : s.attendanceDate <= toDate))
      .filter((s) => {
        if (!q) return true;
        return `${s.sheetCode} ${s.projectTitle.hi} ${s.projectTitle.en} ${s.mateName} ${s.worksiteName.hi} ${s.worksiteName.en}`
          .toLowerCase()
          .includes(q);
      });

    return jsonOk({ items, totalCount: items.length });
  }),

  http.post(apiPattern(API_ENDPOINTS.WORKFORCE.ATTENDANCE), async ({ request }) => {
    const auth = resolveWorkforceActor(request);
    if (auth.errorResponse || !auth.user) return auth.errorResponse!;
    const actor = auth.user;
    if (!actorHasPermission(actor, PERMISSIONS.ATTENDANCE_MARK)) {
      return jsonError(403, 'FORBIDDEN', 'errors.api.forbidden');
    }

    const panchayatId = resolvePanchayatHeader(request, actor);
    const db = getWorkforceMockDb();
    const idempotencyKey = request.headers.get('Idempotency-Key')?.trim();

    if (idempotencyKey) {
      const existingByKey = db.attendanceSheets.find((s) => s.idempotencyKey === idempotencyKey);
      if (existingByKey) {
        return jsonOk({ sheet: existingByKey, deduplicated: true });
      }
    }

    const body = (await request.json().catch(() => ({}))) as {
      projectId?: string;
      worksiteName?: string;
      attendanceDate?: string;
      mode?: 'DRAFT' | 'SUBMITTED';
      rows?: Array<{ labourId: string; status: string; remarks?: string }>;
    };

    const projectId = (body.projectId ?? '').trim();
    const attendanceDate = (body.attendanceDate ?? getTodayKolkataDate()).trim();
    const mode = body.mode === 'DRAFT' ? 'DRAFT' : 'SUBMITTED';
    const todayIst = getTodayKolkataDate();

    if (!projectId || !/^\d{4}-\d{2}-\d{2}$/.test(attendanceDate)) {
      return jsonError(422, 'VALIDATION_ERROR', 'errors.api.validation');
    }

    if (attendanceDate > todayIst) {
      return jsonError(422, 'FUTURE_DATE_NOT_ALLOWED', 'errors.api.validation', {
        attendanceDate: ['Future attendance dates are not permitted.'],
      });
    }

    const project = db.projects.find((p) => p.id === projectId && p.panchayatId === panchayatId);
    if (!project) return jsonError(404, 'NOT_FOUND', 'errors.api.notFound');
    if (!isMateAssignedToProject(actor, project)) {
      return jsonError(403, 'FORBIDDEN', 'errors.api.forbidden');
    }

    const inputRows = body.rows ?? [];
    if (inputRows.length === 0) {
      return jsonError(422, 'EMPTY_ATTENDANCE', 'errors.api.validation', {
        rows: ['Select and mark at least one labourer before saving.'],
      });
    }

    // Prevent duplicate non-rejected attendance for the same project & date (and per labourer!)
    const existingDuplicate = db.attendanceSheets.find(
      (s) =>
        s.panchayatId === panchayatId &&
        s.projectId === project.id &&
        s.attendanceDate === attendanceDate &&
        s.status !== 'REJECTED',
    );
    if (existingDuplicate) {
      return jsonError(409, 'DUPLICATE_ATTENDANCE', 'errors.api.validation', {
        attendanceDate: [`Attendance already ${existingDuplicate.status} for ${project.workCode} on ${attendanceDate}.`],
      });
    }

    const resolvedRows: AttendanceRowEntry[] = [];
    for (const entry of inputRows) {
      if (!isValidAttendanceMark(entry.status)) {
        return jsonError(422, 'UNMARKED_LABOURER', 'errors.api.validation', {
          rows: ['All selected labourers must have explicit Present, Absent, or Half Day status.'],
        });
      }
      const labour = db.labours.find((l) => l.id === entry.labourId && l.projectId === project.id);
      if (!labour) continue;
      resolvedRows.push({
        labourId: labour.id,
        labourCode: labour.labourCode,
        labourName: labour.fullName,
        category: labour.category,
        status: entry.status,
        remarks: (entry.remarks ?? '').trim(),
      });
    }

    if (resolvedRows.length === 0) {
      return jsonError(422, 'VALIDATION_ERROR', 'errors.api.validation');
    }

    const presentCount = resolvedRows.filter((r) => r.status === 'PRESENT').length;
    const absentCount = resolvedRows.filter((r) => r.status === 'ABSENT').length;
    const halfDayCount = resolvedRows.filter((r) => r.status === 'HALF_DAY').length;
    const nowIso = new Date().toISOString();

    const sheet: AttendanceSheet = {
      id: `att-${Date.now()}-${Math.floor(Math.random() * 100)}`,
      sheetCode: nextWorkforceCode('sheet', actor.panchayatCode ?? 'UMW001'),
      panchayatId,
      projectId: project.id,
      projectTitle: project.title,
      workCode: project.workCode,
      worksiteName: body.worksiteName?.trim()
        ? { hi: body.worksiteName.trim(), en: body.worksiteName.trim() }
        : project.worksiteName,
      villageName: project.villageName.en,
      wardNumber: project.wardNumber,
      attendanceDate,
      mateId: actor.id,
      mateName: actor.fullName,
      status: mode,
      rows: resolvedRows,
      totalCount: resolvedRows.length,
      presentCount,
      absentCount,
      halfDayCount,
      submittedAt: mode === 'SUBMITTED' ? nowIso : null,
      verifiedBy: null,
      verifiedByName: null,
      verifiedAt: null,
      rejectedReason: null,
      idempotencyKey,
      correctionHistory: [
        {
          id: `ch-${Date.now()}`,
          action: mode === 'DRAFT' ? 'CREATED_DRAFT' : 'SUBMITTED',
          actorId: actor.id,
          actorName: actor.fullName,
          actorRole: actor.role,
          timestamp: nowIso,
          summary: `Total: ${resolvedRows.length}, Present: ${presentCount}, Absent: ${absentCount}, Half Day: ${halfDayCount}`,
        },
      ],
      updatedAt: nowIso,
    };

    db.attendanceSheets.unshift(sheet);

    if (mode === 'SUBMITTED') {
      emitCrossRoleWorkforceEvent({
        actorId: actor.id,
        actorName: actor.fullName,
        actorRole: actor.role,
        panchayatId,
        action: 'ATTENDANCE_SUBMITTED',
        entityId: sheet.sheetCode,
        details: `${sheet.sheetCode} (${project.workCode}, ${attendanceDate}) submitted: P=${presentCount}, A=${absentCount}, HD=${halfDayCount}`,
        notifyRoles: ['grs', 'sachiv'],
        notifySarpanch: true,
        titleHi: `उपस्थिति प्रस्तुत: ${project.workCode} (${attendanceDate})`,
        titleEn: `Attendance Submitted: ${project.workCode} (${attendanceDate})`,
        msgHi: `मेट ${actor.fullName} ने उपस्थिति दर्ज की: ${presentCount} उपस्थित, ${absentCount} अनुपस्थित, ${halfDayCount} अर्ध-दिवस।`,
        msgEn: `Mate ${actor.fullName} submitted muster: ${presentCount} Present, ${absentCount} Absent, ${halfDayCount} Half Day.`,
        hrefByRole: {
          grs: '/grs/attendance',
          sachiv: '/sachiv/attendance',
          sarpanch: '/sarpanch/attendance',
        },
      });
    }

    await persistWorkforceMockDb();
    return jsonOk({ sheet }, 201);
  }),

  http.patch(apiPattern('/workforce/attendance/:id'), async ({ params, request }) => {
    const auth = resolveWorkforceActor(request);
    if (auth.errorResponse || !auth.user) return auth.errorResponse!;
    const actor = auth.user;
    if (!actorHasPermission(actor, PERMISSIONS.ATTENDANCE_MARK)) {
      return jsonError(403, 'FORBIDDEN', 'errors.api.forbidden');
    }

    const id = getParamId(params);
    const panchayatId = resolvePanchayatHeader(request, actor);
    const db = getWorkforceMockDb();
    const sheet = db.attendanceSheets.find((s) => s.id === id && s.panchayatId === panchayatId);
    if (!sheet) return jsonError(404, 'NOT_FOUND', 'errors.api.notFound');

    if (sheet.status === 'VERIFIED') {
      return jsonError(422, 'ENTRY_LOCKED', 'errors.api.validation', {
        status: ['Verified attendance records cannot be modified.'],
      });
    }
    if (sheet.status !== 'DRAFT' && sheet.status !== 'REJECTED') {
      return jsonError(422, 'ENTRY_LOCKED', 'errors.api.validation');
    }

    const body = (await request.json().catch(() => ({}))) as {
      mode?: 'DRAFT' | 'SUBMITTED';
      rows?: Array<{ labourId: string; status: string; remarks?: string }>;
    };

    if (Array.isArray(body.rows) && body.rows.length > 0) {
      const updatedRows: AttendanceRowEntry[] = [];
      for (const entry of body.rows) {
        if (!isValidAttendanceMark(entry.status)) {
          return jsonError(422, 'UNMARKED_LABOURER', 'errors.api.validation');
        }
        const existingRow = sheet.rows.find((r) => r.labourId === entry.labourId);
        const labour = db.labours.find((l) => l.id === entry.labourId);
        updatedRows.push({
          labourId: entry.labourId,
          labourCode: existingRow?.labourCode ?? labour?.labourCode ?? '',
          labourName: existingRow?.labourName ?? labour?.fullName ?? '',
          category: existingRow?.category ?? labour?.category ?? 'UNSKILLED',
          status: entry.status,
          remarks: (entry.remarks ?? '').trim(),
        });
      }
      sheet.rows = updatedRows;
      sheet.totalCount = updatedRows.length;
      sheet.presentCount = updatedRows.filter((r) => r.status === 'PRESENT').length;
      sheet.absentCount = updatedRows.filter((r) => r.status === 'ABSENT').length;
      sheet.halfDayCount = updatedRows.filter((r) => r.status === 'HALF_DAY').length;
    }

    const nextMode = body.mode === 'DRAFT' ? 'DRAFT' : 'SUBMITTED';
    const wasRejected = sheet.status === 'REJECTED';
    sheet.status = nextMode;
    const nowIso = new Date().toISOString();
    sheet.updatedAt = nowIso;
    if (nextMode === 'SUBMITTED') {
      sheet.submittedAt = nowIso;
      sheet.rejectedReason = null;
    }
    sheet.correctionHistory.push({
      id: `ch-${Date.now()}`,
      action: wasRejected ? 'RESUBMITTED' : nextMode === 'DRAFT' ? 'CREATED_DRAFT' : 'SUBMITTED',
      actorId: actor.id,
      actorName: actor.fullName,
      actorRole: actor.role,
      timestamp: nowIso,
      summary: `Total: ${sheet.totalCount}, Present: ${sheet.presentCount}, Absent: ${sheet.absentCount}, Half Day: ${sheet.halfDayCount}`,
    });

    await persistWorkforceMockDb();
    return jsonOk({ sheet });
  }),

  http.post(apiPattern('/workforce/attendance/:id/verify'), async ({ params, request }) => {
    const auth = resolveWorkforceActor(request);
    if (auth.errorResponse || !auth.user) return auth.errorResponse!;
    const actor = auth.user;
    if (!actorHasPermission(actor, PERMISSIONS.ATTENDANCE_VERIFY)) {
      return jsonError(403, 'FORBIDDEN', 'errors.api.forbidden');
    }

    const id = getParamId(params);
    const panchayatId = resolvePanchayatHeader(request, actor);
    const db = getWorkforceMockDb();
    const sheet = db.attendanceSheets.find((s) => s.id === id && s.panchayatId === panchayatId);
    if (!sheet) return jsonError(404, 'NOT_FOUND', 'errors.api.notFound');

    if (sheet.status !== 'SUBMITTED') {
      return jsonError(422, 'INVALID_TRANSITION', 'errors.api.validation');
    }

    const body = (await request.json().catch(() => ({}))) as { note?: string };
    const nowIso = new Date().toISOString();
    sheet.status = 'VERIFIED';
    sheet.verifiedBy = actor.id;
    sheet.verifiedByName = actor.fullName;
    sheet.verifiedAt = nowIso;
    sheet.rejectedReason = null;
    sheet.updatedAt = nowIso;
    sheet.correctionHistory.push({
      id: `ch-${Date.now()}`,
      action: 'VERIFIED',
      actorId: actor.id,
      actorName: actor.fullName,
      actorRole: actor.role,
      reason: body.note?.trim() || undefined,
      timestamp: nowIso,
      summary: `Verified (${sheet.presentCount}P / ${sheet.absentCount}A / ${sheet.halfDayCount}H)`,
    });

    emitCrossRoleWorkforceEvent({
      actorId: actor.id,
      actorName: actor.fullName,
      actorRole: actor.role,
      panchayatId,
      action: 'ATTENDANCE_VERIFIED',
      entityId: sheet.sheetCode,
      details: `${sheet.sheetCode} verified by ${actor.fullName} (${actor.role})`,
      notifyRoles: ['mate', 'sachiv'],
      notifySarpanch: true,
      titleHi: `उपस्थिति सत्यापित: ${sheet.sheetCode}`,
      titleEn: `Attendance Verified: ${sheet.sheetCode}`,
      msgHi: `${actor.fullName} ने ${sheet.workCode} (${sheet.attendanceDate}) उपस्थिति सत्यापित की।`,
      msgEn: `${actor.fullName} verified muster for ${sheet.workCode} (${sheet.attendanceDate}).`,
      hrefByRole: {
        mate: '/mate/attendance/history',
        sachiv: '/sachiv/attendance',
        sarpanch: '/sarpanch/attendance',
      },
    });

    await persistWorkforceMockDb();
    return jsonOk({ sheet });
  }),

  http.post(apiPattern('/workforce/attendance/:id/reject'), async ({ params, request }) => {
    const auth = resolveWorkforceActor(request);
    if (auth.errorResponse || !auth.user) return auth.errorResponse!;
    const actor = auth.user;
    if (!actorHasPermission(actor, PERMISSIONS.ATTENDANCE_VERIFY)) {
      return jsonError(403, 'FORBIDDEN', 'errors.api.forbidden');
    }

    const id = getParamId(params);
    const panchayatId = resolvePanchayatHeader(request, actor);
    const db = getWorkforceMockDb();
    const sheet = db.attendanceSheets.find((s) => s.id === id && s.panchayatId === panchayatId);
    if (!sheet) return jsonError(404, 'NOT_FOUND', 'errors.api.notFound');

    if (sheet.status !== 'SUBMITTED') {
      return jsonError(422, 'INVALID_TRANSITION', 'errors.api.validation');
    }

    const body = (await request.json().catch(() => ({}))) as { reason?: string };
    const reason = (body.reason ?? '').trim();
    if (reason.length < 3) {
      return jsonError(422, 'REASON_REQUIRED', 'errors.api.validation', {
        reason: ['Rejection reason is mandatory (minimum 3 characters).'],
      });
    }

    const nowIso = new Date().toISOString();
    sheet.status = 'REJECTED';
    sheet.verifiedBy = actor.id;
    sheet.verifiedByName = actor.fullName;
    sheet.verifiedAt = nowIso;
    sheet.rejectedReason = reason;
    sheet.updatedAt = nowIso;
    sheet.correctionHistory.push({
      id: `ch-${Date.now()}`,
      action: 'REJECTED',
      actorId: actor.id,
      actorName: actor.fullName,
      actorRole: actor.role,
      reason,
      timestamp: nowIso,
      summary: `Rejected: ${reason}`,
    });

    emitCrossRoleWorkforceEvent({
      actorId: actor.id,
      actorName: actor.fullName,
      actorRole: actor.role,
      panchayatId,
      action: 'ATTENDANCE_REJECTED',
      entityId: sheet.sheetCode,
      details: `${sheet.sheetCode} rejected by ${actor.fullName}: ${reason}`,
      notifyRoles: ['mate', 'sachiv'],
      notifySarpanch: true,
      titleHi: `उपस्थिति अस्वीकृत (सुधार आवश्यक): ${sheet.sheetCode}`,
      titleEn: `Attendance Rejected: ${sheet.sheetCode}`,
      msgHi: `${actor.fullName}: ${reason}`,
      msgEn: `${actor.fullName}: ${reason}`,
      hrefByRole: {
        mate: '/mate/attendance/history',
        sachiv: '/sachiv/attendance',
        sarpanch: '/sarpanch/attendance',
      },
    });

    await persistWorkforceMockDb();
    return jsonOk({ sheet });
  }),

  /**
   * Private Labour Documents (Presign-verified 3-step file linkage + Verification)
   */
  http.get(apiPattern(API_ENDPOINTS.WORKFORCE.DOCUMENTS), async ({ request }) => {
    const auth = resolveWorkforceActor(request);
    if (auth.errorResponse || !auth.user) return auth.errorResponse!;
    const actor = auth.user;
    if (!actorHasPermission(actor, PERMISSIONS.LABOUR_VIEW)) {
      return jsonError(403, 'FORBIDDEN', 'errors.api.forbidden');
    }

    const panchayatId = resolvePanchayatHeader(request, actor);
    const db = getWorkforceMockDb();
    const url = new URL(request.url);
    const labourId = url.searchParams.get('labourId');
    const projectId = url.searchParams.get('projectId');
    const status = url.searchParams.get('status');

    const allowedProjectIds = new Set(
      db.projects
        .filter((p) => p.panchayatId === panchayatId && isMateAssignedToProject(actor, p))
        .map((p) => p.id),
    );

    const items = db.documents
      .filter((d) => d.panchayatId === panchayatId && allowedProjectIds.has(d.projectId))
      .filter((d) => (!labourId || labourId === 'ALL' ? true : d.labourId === labourId))
      .filter((d) => (!projectId || projectId === 'ALL' ? true : d.projectId === projectId))
      .filter((d) => (!status || status === 'ALL' ? true : d.status === status));

    return jsonOk({ items, totalCount: items.length });
  }),

  http.post(apiPattern(API_ENDPOINTS.WORKFORCE.DOCUMENTS), async ({ request }) => {
    const auth = resolveWorkforceActor(request);
    if (auth.errorResponse || !auth.user) return auth.errorResponse!;
    const actor = auth.user;
    if (!actorHasPermission(actor, PERMISSIONS.LABOUR_DOCUMENT_UPLOAD)) {
      return jsonError(403, 'FORBIDDEN', 'errors.api.forbidden');
    }

    const panchayatId = resolvePanchayatHeader(request, actor);
    const db = getWorkforceMockDb();
    const body = (await request.json().catch(() => ({}))) as {
      labourId?: string;
      projectId?: string;
      category?: LabourDocumentCategory;
      fileId?: string;
      fileName?: string;
      mimeType?: string;
      sizeBytes?: number;
      previewUrl?: string;
    };

    const labour = db.labours.find((l) => l.id === body.labourId && l.panchayatId === panchayatId);
    if (!labour) return jsonError(404, 'NOT_FOUND', 'errors.api.notFound');

    const project = db.projects.find((p) => p.id === (body.projectId || labour.projectId));
    if (!project || !isMateAssignedToProject(actor, project)) {
      return jsonError(403, 'FORBIDDEN', 'errors.api.forbidden');
    }

    if (!body.fileId) {
      return jsonError(422, 'VALIDATION_ERROR', 'errors.api.validation');
    }

    const uploadedFile = db.filesById[body.fileId];
    const nowIso = new Date().toISOString();
    const docRecord: LabourDocumentRecord = {
      id: `ldoc-${Date.now()}-${Math.floor(Math.random() * 100)}`,
      documentCode: nextWorkforceCode('document', actor.panchayatCode ?? 'UMW001'),
      panchayatId,
      labourId: labour.id,
      labourCode: labour.labourCode,
      labourName: labour.fullName,
      projectId: project.id,
      projectTitle: project.title,
      category: body.category ?? 'JOB_CARD',
      fileId: body.fileId,
      fileName: uploadedFile?.fileName ?? body.fileName ?? 'document.pdf',
      mimeType: uploadedFile?.mimeType ?? body.mimeType ?? 'application/pdf',
      sizeBytes: uploadedFile?.sizeBytes ?? body.sizeBytes ?? 12000,
      previewUrl: uploadedFile?.previewUrl ?? body.previewUrl ?? `/assets/mock-upload/${body.fileId}`,
      status: 'PENDING_VERIFICATION',
      uploadedBy: actor.id,
      uploadedByName: actor.fullName,
      uploadedAt: nowIso,
      reviewedBy: null,
      reviewedByName: null,
      reviewedAt: null,
      rejectionReason: null,
      version: 1,
      history: [
        {
          id: `dh-${Date.now()}`,
          action: 'UPLOADED',
          actorName: actor.fullName,
          actorRole: actor.role,
          timestamp: nowIso,
        },
      ],
    };

    db.documents.unshift(docRecord);
    emitCrossRoleWorkforceEvent({
      actorId: actor.id,
      actorName: actor.fullName,
      actorRole: actor.role,
      panchayatId,
      action: 'LABOUR_DOCUMENT_UPLOADED',
      entityId: docRecord.documentCode,
      details: `${docRecord.documentCode} (${docRecord.category}) uploaded for ${labour.labourCode}`,
      notifyRoles: ['grs', 'sachiv'],
      notifySarpanch: true,
      titleHi: `श्रमिक दस्तावेज़ अपलोड: ${labour.fullName} (${docRecord.documentCode})`,
      titleEn: `Labour Document Uploaded: ${labour.fullName} (${docRecord.documentCode})`,
      msgHi: `${actor.fullName} ने ${docRecord.category} अपलोड किया — सत्यापन लंबित।`,
      msgEn: `${actor.fullName} uploaded ${docRecord.category} — pending verification.`,
      hrefByRole: {
        grs: '/grs/documents',
        sachiv: '/sachiv/labour-documents',
        sarpanch: '/sarpanch/labour-documents',
      },
    });

    await persistWorkforceMockDb();
    return jsonOk({ document: docRecord }, 201);
  }),

  http.post(apiPattern('/workforce/documents/:id/verify'), async ({ params, request }) => {
    const auth = resolveWorkforceActor(request);
    if (auth.errorResponse || !auth.user) return auth.errorResponse!;
    const actor = auth.user;
    if (!actorHasPermission(actor, PERMISSIONS.LABOUR_DOCUMENT_VERIFY)) {
      return jsonError(403, 'FORBIDDEN', 'errors.api.forbidden');
    }

    const id = getParamId(params);
    const panchayatId = resolvePanchayatHeader(request, actor);
    const db = getWorkforceMockDb();
    const doc = db.documents.find((d) => d.id === id && d.panchayatId === panchayatId);
    if (!doc) return jsonError(404, 'NOT_FOUND', 'errors.api.notFound');

    const nowIso = new Date().toISOString();
    doc.status = 'VERIFIED';
    doc.reviewedBy = actor.id;
    doc.reviewedByName = actor.fullName;
    doc.reviewedAt = nowIso;
    doc.rejectionReason = null;
    doc.history.push({
      id: `dh-${Date.now()}`,
      action: 'VERIFIED',
      actorName: actor.fullName,
      actorRole: actor.role,
      timestamp: nowIso,
    });

    emitCrossRoleWorkforceEvent({
      actorId: actor.id,
      actorName: actor.fullName,
      actorRole: actor.role,
      panchayatId,
      action: 'LABOUR_DOCUMENT_VERIFIED',
      entityId: doc.documentCode,
      details: `${doc.documentCode} verified by ${actor.fullName}`,
      notifyRoles: ['mate', 'sachiv'],
      notifySarpanch: true,
      titleHi: `दस्तावेज़ सत्यापित: ${doc.documentCode}`,
      titleEn: `Document Verified: ${doc.documentCode}`,
      msgHi: `${doc.labourName} का दस्तावेज़ सत्यापित किया गया।`,
      msgEn: `${doc.labourName}'s document verified by ${actor.fullName}.`,
      hrefByRole: { mate: '/mate/documents', sachiv: '/sachiv/labour-documents', sarpanch: '/sarpanch/labour-documents' },
    });

    await persistWorkforceMockDb();
    return jsonOk({ document: doc });
  }),

  http.post(apiPattern('/workforce/documents/:id/reject'), async ({ params, request }) => {
    const auth = resolveWorkforceActor(request);
    if (auth.errorResponse || !auth.user) return auth.errorResponse!;
    const actor = auth.user;
    if (!actorHasPermission(actor, PERMISSIONS.LABOUR_DOCUMENT_VERIFY)) {
      return jsonError(403, 'FORBIDDEN', 'errors.api.forbidden');
    }

    const id = getParamId(params);
    const panchayatId = resolvePanchayatHeader(request, actor);
    const db = getWorkforceMockDb();
    const doc = db.documents.find((d) => d.id === id && d.panchayatId === panchayatId);
    if (!doc) return jsonError(404, 'NOT_FOUND', 'errors.api.notFound');

    const body = (await request.json().catch(() => ({}))) as { reason?: string };
    const reason = (body.reason ?? '').trim();
    if (reason.length < 3) {
      return jsonError(422, 'REASON_REQUIRED', 'errors.api.validation');
    }

    const nowIso = new Date().toISOString();
    doc.status = 'REJECTED';
    doc.reviewedBy = actor.id;
    doc.reviewedByName = actor.fullName;
    doc.reviewedAt = nowIso;
    doc.rejectionReason = reason;
    doc.history.push({
      id: `dh-${Date.now()}`,
      action: 'REJECTED',
      actorName: actor.fullName,
      actorRole: actor.role,
      note: reason,
      timestamp: nowIso,
    });

    emitCrossRoleWorkforceEvent({
      actorId: actor.id,
      actorName: actor.fullName,
      actorRole: actor.role,
      panchayatId,
      action: 'LABOUR_DOCUMENT_REJECTED',
      entityId: doc.documentCode,
      details: `${doc.documentCode} rejected: ${reason}`,
      notifyRoles: ['mate', 'sachiv'],
      notifySarpanch: true,
      titleHi: `दस्तावेज़ अस्वीकृत: ${doc.documentCode}`,
      titleEn: `Document Rejected: ${doc.documentCode}`,
      msgHi: `${reason}`,
      msgEn: `${reason}`,
      hrefByRole: { mate: '/mate/documents', sachiv: '/sachiv/labour-documents', sarpanch: '/sarpanch/labour-documents' },
    });

    await persistWorkforceMockDb();
    return jsonOk({ document: doc });
  }),

  http.post(apiPattern('/workforce/documents/:id/replace'), async ({ params, request }) => {
    const auth = resolveWorkforceActor(request);
    if (auth.errorResponse || !auth.user) return auth.errorResponse!;
    const actor = auth.user;
    if (!actorHasPermission(actor, PERMISSIONS.LABOUR_DOCUMENT_UPLOAD)) {
      return jsonError(403, 'FORBIDDEN', 'errors.api.forbidden');
    }

    const id = getParamId(params);
    const panchayatId = resolvePanchayatHeader(request, actor);
    const db = getWorkforceMockDb();
    const doc = db.documents.find((d) => d.id === id && d.panchayatId === panchayatId);
    if (!doc) return jsonError(404, 'NOT_FOUND', 'errors.api.notFound');
    if (doc.status !== 'REJECTED') {
      return jsonError(422, 'INVALID_TRANSITION', 'errors.api.validation');
    }

    const body = (await request.json().catch(() => ({}))) as {
      fileId?: string;
      fileName?: string;
      mimeType?: string;
      sizeBytes?: number;
      previewUrl?: string;
    };
    if (!body.fileId) return jsonError(422, 'VALIDATION_ERROR', 'errors.api.validation');

    const uploadedFile = db.filesById[body.fileId];
    const nowIso = new Date().toISOString();
    doc.fileId = body.fileId;
    doc.fileName = uploadedFile?.fileName ?? body.fileName ?? doc.fileName;
    doc.mimeType = uploadedFile?.mimeType ?? body.mimeType ?? doc.mimeType;
    doc.sizeBytes = uploadedFile?.sizeBytes ?? body.sizeBytes ?? doc.sizeBytes;
    doc.previewUrl = uploadedFile?.previewUrl ?? body.previewUrl ?? doc.previewUrl;
    doc.status = 'PENDING_VERIFICATION';
    doc.rejectionReason = null;
    doc.version += 1;
    doc.uploadedAt = nowIso;
    doc.history.push({
      id: `dh-${Date.now()}`,
      action: 'REPLACED',
      actorName: actor.fullName,
      actorRole: actor.role,
      timestamp: nowIso,
    });

    await persistWorkforceMockDb();
    return jsonOk({ document: doc });
  }),

  /**
   * Daily Work Reports (auto-links submitted attendance + updates progress)
   */
  http.get(apiPattern(API_ENDPOINTS.WORKFORCE.WORK_REPORTS), async ({ request }) => {
    const auth = resolveWorkforceActor(request);
    if (auth.errorResponse || !auth.user) return auth.errorResponse!;
    const actor = auth.user;
    if (!actorHasPermission(actor, PERMISSIONS.WORK_REPORT_VIEW)) {
      return jsonError(403, 'FORBIDDEN', 'errors.api.forbidden');
    }

    const panchayatId = resolvePanchayatHeader(request, actor);
    const db = getWorkforceMockDb();
    const url = new URL(request.url);
    const projectId = url.searchParams.get('projectId');

    const allowedProjectIds = new Set(
      db.projects
        .filter((p) => p.panchayatId === panchayatId && isMateAssignedToProject(actor, p))
        .map((p) => p.id),
    );

    const items = db.workReports
      .filter((r) => r.panchayatId === panchayatId && allowedProjectIds.has(r.projectId))
      .filter((r) => (!projectId || projectId === 'ALL' ? true : r.projectId === projectId));

    return jsonOk({ items, totalCount: items.length });
  }),

  http.post(apiPattern(API_ENDPOINTS.WORKFORCE.WORK_REPORTS), async ({ request }) => {
    const auth = resolveWorkforceActor(request);
    if (auth.errorResponse || !auth.user) return auth.errorResponse!;
    const actor = auth.user;
    if (!actorHasPermission(actor, PERMISSIONS.WORK_REPORT_CREATE)) {
      return jsonError(403, 'FORBIDDEN', 'errors.api.forbidden');
    }

    const panchayatId = resolvePanchayatHeader(request, actor);
    const db = getWorkforceMockDb();
    const body = (await request.json().catch(() => ({}))) as {
      projectId?: string;
      worksiteName?: string;
      reportDate?: string;
      workCompletedSummary?: string;
      updatedProgressPct?: number;
      materialsUsed?: string;
      worksiteIssues?: string;
      remarks?: string;
      photoFileIds?: string[];
      photoStage?: WorkMediaStage;
    };

    const projectId = (body.projectId ?? '').trim();
    const reportDate = (body.reportDate ?? getTodayKolkataDate()).trim();
    const summary = (body.workCompletedSummary ?? '').trim();
    if (!projectId || summary.length < 4) {
      return jsonError(422, 'VALIDATION_ERROR', 'errors.api.validation');
    }
    if (reportDate > getTodayKolkataDate()) {
      return jsonError(422, 'FUTURE_DATE_NOT_ALLOWED', 'errors.api.validation');
    }

    const project = db.projects.find((p) => p.id === projectId && p.panchayatId === panchayatId);
    if (!project) return jsonError(404, 'NOT_FOUND', 'errors.api.notFound');
    if (!isMateAssignedToProject(actor, project)) {
      return jsonError(403, 'FORBIDDEN', 'errors.api.forbidden');
    }

    const existingReport = db.workReports.find(
      (r) => r.panchayatId === panchayatId && r.projectId === project.id && r.reportDate === reportDate,
    );
    if (existingReport) {
      return jsonError(409, 'DUPLICATE_WORK_REPORT', 'errors.api.validation', {
        reportDate: [`A daily work report already exists for ${project.workCode} on ${reportDate}.`],
      });
    }

    const nextProgress = Number(body.updatedProgressPct ?? project.progressPct);
    const photoFileIds = body.photoFileIds ?? [];
    const photoStage = body.photoStage ?? 'DURING';
    if (nextProgress === 100) {
      const hasAfterPhoto =
        project.media.some((m) => m.stage === 'AFTER') ||
        (photoStage === 'AFTER' && photoFileIds.length > 0);
      if (!hasAfterPhoto) {
        return jsonError(422, 'AFTER_PHOTO_REQUIRED', 'errors.api.validation', {
          photoStage: ['100% completion requires an AFTER stage worksite photo.'],
        });
      }
    }

    // Automatically pull attendance statistics from submitted/verified attendance on same date/project
    const matchingSheet = db.attendanceSheets.find(
      (s) =>
        s.panchayatId === panchayatId &&
        s.projectId === project.id &&
        s.attendanceDate === reportDate &&
        s.status !== 'REJECTED',
    );

    const photoUrls = photoFileIds.map(
      (fid) => db.filesById[fid]?.previewUrl ?? `/assets/mock-upload/${fid}`,
    );

    const nowIso = new Date().toISOString();
    const report: DailyWorkReport = {
      id: `wrep-${Date.now()}-${Math.floor(Math.random() * 100)}`,
      reportCode: nextWorkforceCode('report', actor.panchayatCode ?? 'UMW001'),
      panchayatId,
      projectId: project.id,
      projectTitle: project.title,
      workCode: project.workCode,
      worksiteName: body.worksiteName?.trim()
        ? { hi: body.worksiteName.trim(), en: body.worksiteName.trim() }
        : project.worksiteName,
      wardNumber: project.wardNumber,
      reportDate,
      attendanceSheetId: matchingSheet?.id ?? null,
      presentCount: matchingSheet?.presentCount ?? 0,
      absentCount: matchingSheet?.absentCount ?? 0,
      halfDayCount: matchingSheet?.halfDayCount ?? 0,
      workCompletedSummary: summary,
      previousProgressPct: project.progressPct,
      updatedProgressPct: nextProgress,
      materialsUsed: (body.materialsUsed ?? '').trim(),
      worksiteIssues: (body.worksiteIssues ?? '').trim(),
      remarks: (body.remarks ?? '').trim(),
      photoFileIds,
      photoUrls,
      submittedBy: actor.id,
      submittedByName: actor.fullName,
      createdAt: nowIso,
    };

    db.workReports.unshift(report);
    project.progressPct = nextProgress;
    project.status = nextProgress >= 100 ? 'COMPLETED' : 'IN_PROGRESS';
    project.updatedAt = nowIso;

    if (photoFileIds[0] && photoUrls[0]) {
      project.media.unshift({
        id: `wmed-${Date.now()}`,
        fileId: photoFileIds[0],
        stage: photoStage,
        caption: { hi: summary, en: summary },
        url: photoUrls[0],
        uploadedBy: actor.id,
        uploadedByName: actor.fullName,
        uploadedAt: nowIso,
        isPublished: project.isPublished,
      });
    }

    syncWorkProgressAcrossDbs({
      projectId: project.id,
      progressPct: nextProgress,
      note: summary,
      stage: photoStage,
      photoUrl: photoUrls[0],
      actorName: actor.fullName,
    });

    emitCrossRoleWorkforceEvent({
      actorId: actor.id,
      actorName: actor.fullName,
      actorRole: actor.role,
      panchayatId,
      action: 'DAILY_WORK_REPORT_SUBMITTED',
      entityId: report.reportCode,
      details: `${report.reportCode} submitted for ${project.workCode} (Progress: ${nextProgress}%)`,
      notifyRoles: ['grs', 'sachiv'],
      notifySarpanch: true,
      titleHi: `दैनिक कार्य रिपोर्ट प्रस्तुत: ${project.workCode} (${nextProgress}%)`,
      titleEn: `Daily Work Report Submitted: ${project.workCode} (${nextProgress}%)`,
      msgHi: `${actor.fullName}: ${summary}`,
      msgEn: `${actor.fullName}: ${summary}`,
      hrefByRole: {
        grs: '/grs/work-reports',
        sachiv: '/sachiv/work-reports',
        sarpanch: '/sarpanch/work-reports',
      },
    });

    await persistWorkforceMockDb();
    return jsonOk({ report, project }, 201);
  }),
];
