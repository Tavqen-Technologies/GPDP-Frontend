import { http } from 'msw';
import { API_ENDPOINTS } from '@/services/api/endpoints';
import { getMockDb, resolveRequestUser } from '../data/mock-db';
import { applySimulationMode, resolveSimulationMode } from '../fixtures/simulation';
import { apiPattern, jsonError, jsonOk } from '../utils/mock-helpers';

export const citizenHandlers = [
  http.get(apiPattern(API_ENDPOINTS.CITIZEN.DASHBOARD), async ({ request }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;

    const db = getMockDb();
    const actor = resolveRequestUser(request);
    const ownComplaints = actor
      ? db.complaints.filter((item) => item.citizenId === actor.id)
      : [];
    const unreadNotifications = actor
      ? db.notifications.filter((item) => item.userId === actor.id && !item.isRead).length
      : 0;

    return jsonOk({
      village: db.village,
      summary: {
        totalWards: db.village.totalWards,
        population: db.village.population,
        families: db.village.families,
        openComplaintsCount: ownComplaints.filter((c) => c.status !== 'CLOSED').length,
        activeNoticesCount: db.notices.length,
        upcomingMeetingsCount: db.meetings.filter((m) => m.status === 'UPCOMING').length,
        ongoingProjectsCount: db.projects.filter((p) => p.status === 'ONGOING').length,
        unreadNotificationsCount: unreadNotifications,
      },
      pinnedNotices: db.notices.filter((n) => n.isPinned),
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
    return jsonOk({
      village: db.village,
      wards: db.wards,
    });
  }),
];
