import { http } from 'msw';
import { API_ENDPOINTS } from '@/services/api/endpoints';
import { getMockDb } from '../data/mock-db';
import { applySimulationMode, resolveSimulationMode } from '../fixtures/simulation';
import {
  apiPattern,
  applyListQuery,
  emptyPaginatedResponse,
  getParamId,
  jsonError,
  jsonOk,
} from '../utils/mock-helpers';

export const projectHandlers = [
  http.get(apiPattern(API_ENDPOINTS.PROJECTS.LIST), async ({ request }) => {
    const mode = resolveSimulationMode(request.url);
    const simulated = await applySimulationMode(mode);
    if (simulated) return simulated;

    if (mode === 'empty') {
      return jsonOk(emptyPaginatedResponse());
    }

    const db = getMockDb();
    const sanitizeProject = (p: (typeof db.projects)[number]) => ({
      ...p,
      media: p.media?.filter((item) => item.isPublished),
    });

    const publishedProjects = db.projects
      .filter((p) => p.isPublished !== false)
      .map(sanitizeProject);

    const statusMatches = (projectStatus: string, requestedStatus: string): boolean => {
      if (projectStatus === requestedStatus) return true;
      if (requestedStatus === 'ONGOING' && projectStatus === 'IN_PROGRESS') return true;
      if (requestedStatus === 'IN_PROGRESS' && projectStatus === 'ONGOING') return true;
      if (requestedStatus === 'DELAYED' && projectStatus === 'ON_HOLD') return true;
      if (requestedStatus === 'ON_HOLD' && projectStatus === 'DELAYED') return true;
      return false;
    };

    const result = applyListQuery(publishedProjects, request.url, {
      getSearchText: (p) =>
        `${p.title.hi} ${p.title.en} ${p.workCode ?? ''} ${p.location.hi} ${p.location.en} ${p.wardNumber}`,
      filterPredicate: (p, params) => {
        const status = params.get('status');
        if (status && !statusMatches(p.status, status)) return false;
        const category = params.get('category');
        if (category && p.category !== category) return false;
        const ward = params.get('ward');
        if (ward && p.wardNumber !== ward) return false;
        const financialYear = params.get('financialYear') || params.get('fy');
        if (financialYear && p.financialYear !== financialYear) return false;
        const village = params.get('village');
        if (village && p.villageName && p.villageName.en !== village && p.villageName.hi !== village) {
          return false;
        }
        return true;
      },
      getSortValue: (p, sortBy) => {
        if (sortBy === 'progress') return p.progressPercent;
        if (sortBy === 'budget') return p.budgetInr;
        return p.id;
      },
    });
    return jsonOk(result);
  }),

  http.get(apiPattern('/projects/:id'), async ({ request, params }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;

    const db = getMockDb();
    const project = db.projects.find((p) => p.id === getParamId(params) && p.isPublished !== false);
    if (!project) {
      return jsonError(404, 'NOT_FOUND', 'errors.api.notFound');
    }
    return jsonOk({
      ...project,
      media: project.media?.filter((item) => item.isPublished),
    });
  }),
];
