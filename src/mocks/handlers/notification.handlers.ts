import { http } from 'msw';
import { API_ENDPOINTS } from '@/services/api/endpoints';
import { getMockDb, resolveRequestUser } from '../data/mock-db';
import { applySimulationMode, resolveSimulationMode } from '../fixtures/simulation';
import {
  apiPattern,
  applyListQuery,
  emptyPaginatedResponse,
  getParamId,
  jsonError,
  jsonOk,
} from '../utils/mock-helpers';

export const notificationHandlers = [
  http.get(apiPattern(API_ENDPOINTS.NOTIFICATIONS.LIST), async ({ request }) => {
    const mode = resolveSimulationMode(request.url);
    const simulated = await applySimulationMode(mode);
    if (simulated) return simulated;

    const actor = resolveRequestUser(request);
    if (!actor) {
      return jsonError(401, 'UNAUTHORIZED', 'errors.api.unauthorized');
    }

    if (mode === 'empty') {
      return jsonOk({
        ...emptyPaginatedResponse(),
        unreadCount: 0,
      });
    }

    const db = getMockDb();
    const userNotifications = db.notifications.filter((n) => n.userId === actor.id);
    const unreadCount = userNotifications.filter((n) => !n.isRead).length;
    const paginated = applyListQuery(userNotifications, request.url, {
      getSearchText: (n) => `${n.title.hi} ${n.title.en} ${n.message.hi}`,
      filterPredicate: (n, params) => {
        const category = params.get('category');
        if (category && n.category !== category) return false;
        const unreadOnly = params.get('unreadOnly');
        if (unreadOnly === 'true' && n.isRead) return false;
        return true;
      },
    });

    return jsonOk({
      ...paginated,
      unreadCount,
    });
  }),

  http.patch(apiPattern('/notifications/:id/read'), async ({ request, params }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;

    const actor = resolveRequestUser(request);
    if (!actor) {
      return jsonError(401, 'UNAUTHORIZED', 'errors.api.unauthorized');
    }

    const db = getMockDb();
    const id = getParamId(params);
    const notification = db.notifications.find(
      (n) => n.id === id && n.userId === actor.id,
    );
    if (!notification) {
      return jsonError(404, 'NOT_FOUND', 'errors.api.notFound');
    }

    notification.isRead = true;
    const unreadCount = db.notifications.filter(
      (n) => n.userId === actor.id && !n.isRead,
    ).length;

    return jsonOk({ notification, unreadCount });
  }),

  http.patch(apiPattern(API_ENDPOINTS.NOTIFICATIONS.READ_ALL), async ({ request }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;

    const actor = resolveRequestUser(request);
    if (!actor) {
      return jsonError(401, 'UNAUTHORIZED', 'errors.api.unauthorized');
    }

    const db = getMockDb();
    for (const item of db.notifications) {
      if (item.userId === actor.id) {
        item.isRead = true;
      }
    }

    return jsonOk({ unreadCount: 0 });
  }),
];
