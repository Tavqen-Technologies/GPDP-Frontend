import { http } from 'msw';
import { COMPLAINT_CATEGORY_LABELS } from '@/constants/citizen.constants';
import { API_ENDPOINTS } from '@/services/api/endpoints';
import { USER_ROLES } from '@/types';
import { getMockDb, resolveRequestUser } from '../data/mock-db';
import { INITIAL_PANCHAYATS, PANCHAYAT_VILLAGES } from '../data/panchayats';
import { getIdentityMockDb } from '../data/users';
import { getWorkforceMockDb, persistWorkforceMockDb } from '../data/workforce-db';
import { applySimulationMode, resolveSimulationMode } from '../fixtures/simulation';
import {
  buildAuthoritativePublicMembers,
  buildAuthoritativeWards,
} from '../utils/public-representatives';
import {
  apiPattern,
  applyListQuery,
  emptyPaginatedResponse,
  getRouteParam,
  jsonError,
  jsonOk,
} from '../utils/mock-helpers';

const uploadedMediaRegistry = new Map<
  string,
  { id: string; fileName: string; mimeType: string; sizeBytes: number; uploaded: boolean; previewUrl: string }
>();

function filterActivePublishedNotices<T extends { status?: string; expiresAt?: string }>(items: readonly T[]): T[] {
  const now = Date.now();
  return items.filter((n) => {
    if (n.status === 'DRAFT' || n.status === 'ARCHIVED') return false;
    if (n.expiresAt && new Date(n.expiresAt).getTime() < now) return false;
    return true;
  });
}

export const publicHandlers = [
  http.get(apiPattern(API_ENDPOINTS.PUBLIC.PANCHAYATS), async ({ request }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;
    const identityDb = getIdentityMockDb();
    return jsonOk({ items: identityDb.panchayats.length > 0 ? identityDb.panchayats : INITIAL_PANCHAYATS });
  }),

  http.get(apiPattern('/public/p/:code/home'), async ({ params, request }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;

    const code = getRouteParam(params, 'code', 0).toUpperCase();
    const matched =
      INITIAL_PANCHAYATS.find((p) => p.code === code || p.slug.toUpperCase() === code) ??
      INITIAL_PANCHAYATS[0]!;
    const db = getMockDb();
    const publishedNotices = filterActivePublishedNotices(db.notices);
    return jsonOk({
      village: db.village,
      latestNotices: publishedNotices.slice(0, 3),
      upcomingMeeting: db.meetings.find((m) => m.isPublished !== false && m.status === 'UPCOMING') ?? null,
      activeWorks: db.projects
        .filter((p) => p.isPublished !== false && (p.status === 'IN_PROGRESS' || p.status === 'ONGOING'))
        .slice(0, 2),
      keyRepresentatives: buildAuthoritativePublicMembers(
        matched.id,
        db.village.id,
        db.members,
      ).filter((m) =>
        [USER_ROLES.SARPANCH, USER_ROLES.SACHIV, USER_ROLES.SAHAYAK_SACHIV].includes(
          m.role as typeof USER_ROLES.SARPANCH | typeof USER_ROLES.SACHIV | typeof USER_ROLES.SAHAYAK_SACHIV,
        ),
      ),
    });
  }),

  http.get(apiPattern('/public/p/:code/profile'), async ({ params, request }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;

    const code = getRouteParam(params, 'code', 0).toUpperCase();
    const matched =
      INITIAL_PANCHAYATS.find((p) => p.code === code || p.slug.toUpperCase() === code) ??
      INITIAL_PANCHAYATS[0]!;
    const db = getMockDb();
    return jsonOk({
      village: db.village,
      wards: buildAuthoritativeWards(matched.id, db.wards),
      panchayatCode: db.village.code,
    });
  }),

  http.get(apiPattern('/public/p/:code/villages'), async ({ params, request }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;

    const code = getRouteParam(params, 'code', 0).toUpperCase();
    const matched = INITIAL_PANCHAYATS.find((p) => p.code === code || p.slug.toUpperCase() === code) ?? INITIAL_PANCHAYATS[0]!;
    const villages = PANCHAYAT_VILLAGES[matched.id] ?? [matched.shortName];
    return jsonOk({ items: villages.map((name, idx) => ({ id: `${matched.id}-v-${idx + 1}`, name })) });
  }),

  http.get(apiPattern('/public/p/:code/wards'), async ({ request }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;
    const db = getMockDb();
    return jsonOk({ items: db.wards });
  }),

  http.get(apiPattern('/public/p/:code/categories'), async ({ request }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;
    const items = Object.entries(COMPLAINT_CATEGORY_LABELS).map(([id, label]) => ({
      id,
      code: id,
      label,
    }));
    return jsonOk({
      items,
      limits: {
        maxComplaintsPerDay: 10,
        maxAttachmentsPerComplaint: 5,
        reopenWindowDays: 15,
        autoCloseDays: 7,
      },
    });
  }),

  http.get(apiPattern('/public/p/:code/facilities'), async ({ request }) => {
    const mode = resolveSimulationMode(request.url);
    const simulated = await applySimulationMode(mode);
    if (simulated) return simulated;
    if (mode === 'empty') return jsonOk(emptyPaginatedResponse());

    const db = getMockDb();
    const result = applyListQuery(db.publicFacilities, request.url, {
      getSearchText: (f) => `${f.name.hi} ${f.name.en} ${f.address.hi} ${f.address.en} ${f.category}`,
      filterPredicate: (f, params) => {
        const category = params.get('category');
        if (category && f.category !== category) return false;
        const ward = params.get('ward');
        if (ward && f.wardNumber !== ward) return false;
        return true;
      },
    });
    return jsonOk(result);
  }),

  http.get(apiPattern('/public/p/:code/documents'), async ({ request }) => {
    const mode = resolveSimulationMode(request.url);
    const simulated = await applySimulationMode(mode);
    if (simulated) return simulated;
    if (mode === 'empty') return jsonOk(emptyPaginatedResponse());

    const db = getMockDb();
    const result = applyListQuery(db.publicDocuments, request.url, {
      getSearchText: (d) =>
        `${d.title.hi} ${d.title.en} ${d.description?.hi ?? ''} ${d.description?.en ?? ''} ${d.documentNumber ?? ''}`,
      filterPredicate: (d, params) => {
        const category = params.get('category');
        if (category && d.category !== category) return false;
        return true;
      },
      getSortValue: (d) => d.publishedAt,
    });
    return jsonOk(result);
  }),

  http.get(apiPattern('/public/p/:code/announcements'), async ({ request }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;
    const db = getMockDb();
    return jsonOk({ items: filterActivePublishedNotices(db.notices) });
  }),

  http.get(apiPattern('/public/p/:code/announcements/:announcementId'), async ({ params, request }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;
    const id = getRouteParam(params, 'announcementId', 1);
    const db = getMockDb();
    const notice = filterActivePublishedNotices(db.notices).find((n) => n.id === id);
    if (!notice) return jsonError(404, 'NOT_FOUND', 'errors.api.notFound');
    return jsonOk(notice);
  }),

  http.get(apiPattern('/public/p/:code/meetings'), async ({ request }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;
    const db = getMockDb();
    const items = db.meetings
      .filter((m) => m.isPublished !== false)
      .map((m) => {
        const { minutesSummary, minutesUrl, ...rest } = m;
        return {
          ...rest,
          ...(m.isMinutesPublished !== false ? { minutesSummary, minutesUrl } : {}),
        };
      });
    return jsonOk({ items });
  }),

  http.get(apiPattern('/public/p/:code/meetings/:meetingId'), async ({ params, request }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;
    const id = getRouteParam(params, 'meetingId', 1);
    const db = getMockDb();
    const meeting = db.meetings.find((m) => m.id === id && m.isPublished !== false);
    if (!meeting) return jsonError(404, 'NOT_FOUND', 'errors.api.notFound');
    const { minutesSummary, minutesUrl, ...rest } = meeting;
    return jsonOk({
      ...rest,
      ...(meeting.isMinutesPublished !== false ? { minutesSummary, minutesUrl } : {}),
    });
  }),

  http.get(apiPattern('/public/p/:code/works'), async ({ request }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;
    const db = getMockDb();
    const items = db.projects
      .filter((p) => p.isPublished !== false)
      .map((p) => ({ ...p, media: p.media?.filter((m) => m.isPublished) }));
    return jsonOk({ items });
  }),

  http.get(apiPattern('/public/p/:code/works/:workId'), async ({ params, request }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;
    const id = getRouteParam(params, 'workId', 1);
    const db = getMockDb();
    const work = db.projects.find((p) => p.id === id && p.isPublished !== false);
    if (!work) return jsonError(404, 'NOT_FOUND', 'errors.api.notFound');
    return jsonOk({ ...work, media: work.media?.filter((m) => m.isPublished) });
  }),

  /**
   * 3-Step Documented Upload Flow: presign -> upload -> complete
   */
  http.post(apiPattern(API_ENDPOINTS.UPLOADS.PRESIGN), async ({ request }) => {
    const actor = resolveRequestUser(request);
    if (!actor) return jsonError(401, 'UNAUTHORIZED', 'errors.api.unauthorized');

    const body = (await request.json().catch(() => ({}))) as {
      fileName?: string;
      mimeType?: string;
      contentType?: string;
      sizeBytes?: number;
    };

    const fileName = (body.fileName ?? 'attachment.jpg').trim();
    const mimeType = (body.contentType ?? body.mimeType ?? 'image/jpeg').trim();
    const sizeBytes = Number(body.sizeBytes ?? 0);

    const maxBytes = mimeType.includes('pdf') ? 25 * 1024 * 1024 : 10 * 1024 * 1024;
    if (sizeBytes > maxBytes) {
      return jsonError(413, 'FILE_TOO_LARGE', 'errors.api.validation', {
        files: ['validation.fileTooLarge'],
      });
    }

    const mediaId = `med-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const uploadUrl = `/api/v1/uploads/mock/${mediaId}`;
    uploadedMediaRegistry.set(mediaId, {
      id: mediaId,
      fileName,
      mimeType,
      sizeBytes,
      uploaded: false,
      previewUrl: `/assets/mock-upload/${mediaId}`,
    });

    const wfDb = getWorkforceMockDb();
    wfDb.filesById[mediaId] = {
      id: mediaId,
      fileName,
      mimeType,
      sizeBytes,
      status: 'PENDING',
      previewUrl: `/assets/mock-upload/${mediaId}`,
      uploadedBy: actor.id,
      uploadedAt: new Date().toISOString(),
    };

    return jsonOk({
      mediaId,
      fileId: mediaId,
      status: 'PENDING',
      uploadUrl,
      upload: {
        url: uploadUrl,
        method: 'PUT',
        headers: { 'Content-Type': mimeType },
      },
      fileName,
    });
  }),

  http.put(apiPattern('/uploads/mock/:id'), async ({ params, request }) => {
    const id = getRouteParam(params, 'id', 0);
    const entry = uploadedMediaRegistry.get(id);
    const wfDb = getWorkforceMockDb();
    const wfFile = wfDb.filesById[id];

    let dataUrlPreview: string | undefined;
    try {
      const buf = await request.arrayBuffer();
      if (buf.byteLength > 0 && buf.byteLength <= 2 * 1024 * 1024) {
        const mime = wfFile?.mimeType || entry?.mimeType || 'image/png';
        const bytes = new Uint8Array(buf);
        let binary = '';
        for (let i = 0; i < bytes.length; i += 1) {
          binary += String.fromCharCode(bytes[i] ?? 0);
        }
        dataUrlPreview = `data:${mime};base64,${btoa(binary)}`;
      }
    } catch {
      // Fallback to placeholder url if binary encoding unavailable
    }

    if (entry) {
      entry.uploaded = true;
      if (dataUrlPreview) entry.previewUrl = dataUrlPreview;
    }
    if (wfFile) {
      if (dataUrlPreview) wfFile.previewUrl = dataUrlPreview;
    }
    return jsonOk({ mediaId: id, fileId: id, uploaded: true });
  }),

  http.post(apiPattern(API_ENDPOINTS.UPLOADS.COMPLETE), async ({ request }) => {
    const body = (await request.json().catch(() => ({}))) as {
      mediaId?: string;
      fileId?: string;
      previewUrl?: string;
    };
    const mediaId = body.fileId ?? body.mediaId ?? '';
    const entry = uploadedMediaRegistry.get(mediaId);
    if (entry) {
      entry.uploaded = true;
      if (body.previewUrl) entry.previewUrl = body.previewUrl;
    }
    const wfDb = getWorkforceMockDb();
    const wfFile = wfDb.filesById[mediaId];
    if (wfFile) {
      wfFile.status = 'READY';
      if (body.previewUrl) wfFile.previewUrl = body.previewUrl;
      await persistWorkforceMockDb();
    }
    return jsonOk({
      mediaId,
      fileId: mediaId,
      status: 'READY',
      url: wfFile?.previewUrl ?? entry?.previewUrl ?? body.previewUrl ?? `/assets/mock-upload/${mediaId}`,
      verified: true,
    });
  }),
];
