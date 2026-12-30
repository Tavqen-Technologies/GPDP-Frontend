import { http } from 'msw';
import { API_ENDPOINTS } from '@/services/api/endpoints';
import { USER_ROLES } from '@/types';
import { getMockDb, resolveRequestUser } from '../data/mock-db';
import { applySimulationMode, resolveSimulationMode } from '../fixtures/simulation';
import {
  buildAuthoritativePublicMembers,
  buildAuthoritativeWards,
} from '../utils/public-representatives';
import { getStoredRepresentativePhoto } from '../persistence/profile-photo-store';
import { getIdentityMockDb } from '../data/users';
import { apiPattern, jsonError, jsonOk } from '../utils/mock-helpers';

export const citizenHandlers = [
  http.get(apiPattern(API_ENDPOINTS.CITIZEN.DASHBOARD), async ({ request }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;

    const db = getMockDb();
    const actor = resolveRequestUser(request);
    const ownComplaints = actor ? db.complaints.filter((item) => item.citizenId === actor.id) : [];
    const unreadNotificationsCount = actor
      ? db.notifications.filter((item) => item.userId === actor.id && !item.isRead).length
      : 0;
    const savedIds = actor ? (db.savedNoticeIdsByUser[actor.id] ?? []) : [];
    const publishedNotices = db.notices.filter(
      (n) => n.status !== 'DRAFT' && n.status !== 'ARCHIVED' && (!n.expiresAt || new Date(n.expiresAt).getTime() >= Date.now()),
    );
    const resolvedOwnCount = ownComplaints.filter((c) => c.status === 'RESOLVED' || c.status === 'CLOSED').length;
    const pendingOwnCount = ownComplaints.filter((c) => c.status !== 'RESOLVED' && c.status !== 'CLOSED' && c.status !== 'REJECTED').length;

    return jsonOk({
      village: db.village,
      summary: {
        totalComplaintsCount: actor ? ownComplaints.length : 0,
        pendingComplaintsCount: actor ? pendingOwnCount : 0,
        resolvedComplaintsCount: actor ? resolvedOwnCount : 0,
        openComplaintsCount: ownComplaints.filter((c) => c.status !== 'CLOSED').length,
        activeNoticesCount: publishedNotices.length,
        upcomingMeetingsCount: db.meetings.filter((m) => m.isPublished !== false && m.status === 'UPCOMING').length,
        ongoingProjectsCount: db.projects.filter(
          (p) => p.isPublished !== false && (p.status === 'IN_PROGRESS' || p.status === 'ONGOING'),
        ).length,
        unreadNotificationsCount,
      },
      importantAnnouncement: publishedNotices.find((n) => n.isPinned) ?? publishedNotices[0] ?? null,
      latestNotices: publishedNotices.slice(0, 3).map((n) => ({
        ...n,
        isSavedByCitizen: savedIds.includes(n.id),
      })),
      recentComplaints: actor ? ownComplaints.slice(0, 3) : [],
      activeProjects: db.projects
        .filter((p) => p.isPublished !== false && (p.status === 'IN_PROGRESS' || p.status === 'ONGOING' || p.status === 'APPROVED'))
        .slice(0, 2),
      upcomingMeeting: db.meetings.find((m) => m.isPublished !== false && m.status === 'UPCOMING') ?? null,
      featuredSchemes: db.schemes.slice(0, 5),
      keyRepresentatives: buildAuthoritativePublicMembers(
        actor?.panchayatId ?? db.village.id,
        db.village.id,
        db.members,
      ).filter((m) =>
        [USER_ROLES.SARPANCH, USER_ROLES.SACHIV, USER_ROLES.SAHAYAK_SACHIV].includes(
          m.role as
            | typeof USER_ROLES.SARPANCH
            | typeof USER_ROLES.SACHIV
            | typeof USER_ROLES.SAHAYAK_SACHIV,
        ),
      ),
    });
  }),

  http.get(apiPattern(API_ENDPOINTS.CITIZEN.SEARCH), async ({ request }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;

    const actor = resolveRequestUser(request);
    const url = new URL(request.url);
    const q = (url.searchParams.get('q') ?? '').trim().toLowerCase();

    if (!q) {
      return jsonOk({
        notices: [],
        schemes: [],
        meetings: [],
        complaints: [],
        projects: [],
        services: [],
      });
    }

    const db = getMockDb();

    return jsonOk({
      notices: db.notices
        .filter((n) =>
          `${n.title.hi} ${n.title.en} ${n.summary.hi} ${n.summary.en}`.toLowerCase().includes(q),
        )
        .slice(0, 4),
      schemes: db.schemes
        .filter((s) =>
          `${s.title.hi} ${s.title.en} ${s.summary.hi} ${s.category}`.toLowerCase().includes(q),
        )
        .slice(0, 4),
      meetings: db.meetings
        .filter(
          (m) =>
            m.isPublished !== false &&
            `${m.title.hi} ${m.title.en} ${m.agenda.hi} ${m.agenda.en}`.toLowerCase().includes(q),
        )
        .slice(0, 4),
      // Strictly expose only complaints owned by the currently authenticated citizen
      complaints: actor
        ? db.complaints
            .filter(
              (c) =>
                c.citizenId === actor.id &&
                `${c.ticketNumber} ${c.title} ${c.description}`.toLowerCase().includes(q),
            )
            .slice(0, 4)
        : [],
      projects: db.projects
        .filter(
          (p) =>
            p.isPublished !== false &&
            `${p.title.hi} ${p.title.en} ${p.workCode ?? ''} ${p.location.hi} ${p.wardNumber}`
              .toLowerCase()
              .includes(q),
        )
        .slice(0, 4),
      services: db.services
        .filter(
          (s) =>
            (s.verificationStatus === 'VERIFIED' || s.verificationStatus === 'APPROVED') &&
            s.isActive !== false &&
            `${s.businessName} ${s.ownerName} ${s.description.hi} ${s.description.en} ${s.category}`
              .toLowerCase()
              .includes(q),
        )
        .slice(0, 4),
    });
  }),

  http.get(apiPattern(API_ENDPOINTS.CITIZEN.VILLAGE), async ({ request }) => {
    const mode = resolveSimulationMode(request.url);
    const simulated = await applySimulationMode(mode);
    if (simulated) return simulated;

    if (mode === 'empty') {
      return jsonError(404, 'NOT_FOUND', 'errors.api.notFound');
    }

    const db = getMockDb();
    const actor = resolveRequestUser(request);
    const panchayatId = actor?.panchayatId ?? db.village.id;
    const identityDb = getIdentityMockDb();
    const authoritativeWards = buildAuthoritativeWards(panchayatId, db.wards);
    const enrichedWards = authoritativeWards.map((ward) => {
      const assignedPanch = identityDb.users.find(
        (u) =>
          u.panchayatId === panchayatId &&
          u.role === USER_ROLES.PANCH &&
          u.status === 'ACTIVE' &&
          (u.wardNumber === ward.wardNumber ||
            u.wardIds?.includes(ward.wardNumber) ||
            u.wardIds?.includes(`ward-${ward.wardNumber}`)),
      );
      if (!assignedPanch) {
        return { ...ward, panchPhotoUrl: null };
      }
      const storedPhoto = getStoredRepresentativePhoto(
        db.village.id,
        USER_ROLES.PANCH,
        assignedPanch.id,
      );
      return {
        ...ward,
        panchName: assignedPanch.fullName,
        panchPhotoUrl: storedPhoto ?? assignedPanch.avatarUrl ?? null,
      };
    });

    return jsonOk({
      village: db.village,
      wards: enrichedWards,
    });
  }),
];
