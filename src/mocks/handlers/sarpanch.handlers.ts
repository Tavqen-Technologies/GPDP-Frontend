import { http } from 'msw';
import {
  getSarpanchMockDb,
  persistSarpanchMockDb,
  type SarpanchMockDatabase,
} from '@/features/sarpanch/data/sarpanch-mock-db';
import type {
  SarpanchActivityItem,
  SarpanchComplaintItem,
  SarpanchReportTableRow,
} from '@/features/sarpanch/types';
import { API_ENDPOINTS } from '@/services/api/endpoints';
import { USER_ROLES, type User } from '@/types';
import { getMockDb, persistMockDb } from '../data/mock-db';
import {
  findIdentityUserById,
  getIdentityMockDb,
  persistIdentityMockDb,
  resolveAuthenticatedActor,
} from '../data/users';
import { applySimulationMode, resolveSimulationMode } from '../fixtures/simulation';
import {
  deleteStoredRepresentativePhoto,
  getStoredRepresentativePhoto,
  saveStoredRepresentativePhoto,
  validateAndEncodeUploadedPhoto,
} from '../persistence/profile-photo-store';
import { apiPattern, getParamId, jsonError, jsonOk } from '../utils/mock-helpers';

function guardSarpanchActor(request: Request):
  | { user: User; errorResponse: null }
  | { user: null; errorResponse: Response } {
  const auth = resolveAuthenticatedActor(request);
  if (auth.errorStatus) {
    return {
      user: null,
      errorResponse: jsonError(
        auth.errorStatus,
        auth.errorStatus === 401 ? 'UNAUTHORIZED' : 'FORBIDDEN',
        auth.errorKey!,
      ),
    };
  }
  if (
    auth.user.role !== USER_ROLES.SARPANCH &&
    auth.user.role !== USER_ROLES.TAVQEN_ADMIN
  ) {
    return {
      user: null,
      errorResponse: jsonError(403, 'FORBIDDEN', 'errors.api.forbidden'),
    };
  }
  return { user: auth.user, errorResponse: null };
}

function getCombinedComplaints(db: SarpanchMockDatabase): SarpanchComplaintItem[] {
  const citizenExtras: SarpanchComplaintItem[] = [];
  try {
    const publicDb = getMockDb();
    for (const cmp of publicDb.complaints) {
      if (db.complaints.some((existing) => existing.ticketNumber === cmp.ticketNumber)) continue;
      citizenExtras.push({
        id: cmp.id,
        ticketNumber: cmp.ticketNumber,
        title: { hi: cmp.title, en: cmp.title },
        wardNumber: cmp.wardNumber || '04',
        category: { hi: cmp.category, en: cmp.category },
        daysOpen: 1,
        priority: cmp.priority === 'HIGH' ? 'HIGH' : 'MEDIUM',
        state: cmp.status === 'CLOSED' || cmp.status === 'RESOLVED' ? 'RESOLVED' : 'PENDING_ACTION',
        isConfidential: false,
        slaDeadlineNote: { hi: 'नागरिक पोर्टल से नई शिकायत', en: 'New citizen submission' },
        description: { hi: cmp.description, en: cmp.description },
        attachments: [],
        timeline: cmp.statusTimeline.map((st, idx) => ({
          id: `ctl-${cmp.id}-${idx}`,
          title: st.note ?? { hi: st.status, en: st.status },
          subtitle: { hi: st.timestamp.slice(0, 10), en: st.timestamp.slice(0, 10) },
          statusLabel: { hi: st.status, en: st.status },
          tone: 'info',
        })),
      });
    }
  } catch {
    // Ignore if shared citizen db is unavailable during isolated tests
  }
  return [...citizenExtras, ...db.complaints];
}

export const sarpanchHandlers = [
  http.get(apiPattern(API_ENDPOINTS.SARPANCH.DASHBOARD), async ({ request }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;

    const url = new URL(request.url);
    const ward = url.searchParams.get('ward') ?? 'ALL';
    const period = url.searchParams.get('period') ?? 'dec-2026';
    const db = getSarpanchMockDb();
    const combinedComplaints = getCombinedComplaints(db);

    const wardPool = ward === 'ALL' ? db.wards : db.wards.filter((w) => w.wardNumber === ward);
    const totalPopulation =
      ward === 'ALL'
        ? wardPool.reduce((acc, w) => acc + w.population, 0)
        : (wardPool[0]?.population ?? 540);

    const filteredProposals = db.approvals.filter(
      (item) => item.status === 'PENDING' && (ward === 'ALL' || item.wardNumber === ward),
    );
    const filteredComplaints = combinedComplaints.filter(
      (item) => item.state !== 'RESOLVED' && (ward === 'ALL' || item.wardNumber === ward),
    );
    const filteredProjects = db.projects.filter(
      (item) => item.status !== 'COMPLETED' && (ward === 'ALL' || item.wardNumber === ward),
    );

    const scaleMultiplier = period === 'nov-2026' ? 0.85 : 1;
    const spentFromHeads = Number(
      db.budgetHeads.reduce((acc, h) => acc + h.spentLakhs * scaleMultiplier, 0).toFixed(1),
    );
    const sanctionedFromHeads = Number(
      db.budgetHeads.reduce((acc, h) => acc + h.allocatedLakhs, 0).toFixed(1),
    );
    const remainingFromHeads = Number(Math.max(0, sanctionedFromHeads - spentFromHeads).toFixed(1));
    const utilizationPercent =
      sanctionedFromHeads > 0 ? Math.round((spentFromHeads / sanctionedFromHeads) * 100) : 0;

    const monthlyPoints =
      period === 'nov-2026'
        ? db.monthlyComplaints.slice(0, 5)
        : period === 'fy-2026-27'
          ? db.monthlyComplaints
          : db.monthlyComplaints;

    const recentActivity: SarpanchActivityItem[] = [
      ...db.staffUpdates.slice(0, 2).map((u) => ({
        id: `act-${u.id}`,
        title: u.title,
        subtitle: u.subtitle,
        href: `/sarpanch/wards/${u.wardNumber}`,
        tone: u.tone,
      })),
      ...db.approvals.slice(0, 2).map((a) => ({
        id: `act-app-${a.id}`,
        title: a.title,
        subtitle: {
          hi: `${a.code} · ${a.submittedDateLabel.hi}`,
          en: `${a.code} · ${a.submittedDateLabel.en}`,
        },
        href: `/sarpanch/approvals/${a.id}`,
        tone: (a.status === 'APPROVED'
          ? 'approved'
          : a.status === 'RETURNED'
            ? 'returned'
            : 'pending') as SarpanchActivityItem['tone'],
      })),
    ].slice(0, 4);

    return jsonOk({
      stats: {
        totalPopulation,
        openComplaints:
          ward === 'ALL'
            ? Math.max(
                filteredComplaints.length,
                period === 'nov-2026' ? 17 : db.villageStats.openComplaints,
              )
            : filteredComplaints.length,
        pendingApprovals: filteredProposals.length,
        activeWorks: filteredProjects.length,
        overdueComplaints: filteredComplaints.filter((c) => c.state === 'OVERDUE').length,
        totalBudgetLakhs: sanctionedFromHeads,
        spentBudgetLakhs: spentFromHeads,
        remainingBudgetLakhs: remainingFromHeads,
        utilizationPercent,
      },
      monthlyComplaints: monthlyPoints,
      pendingProposals: filteredProposals.slice(0, 3),
      attentionComplaints: filteredComplaints.slice(0, 3),
      projects: db.projects.filter((p) => ward === 'ALL' || p.wardNumber === ward).slice(0, 4),
      upcomingMeeting: db.gramSabhaMeetings.find((m) => m.status === 'UPCOMING') ?? null,
      recentActivity,
    });
  }),

  http.get(apiPattern(API_ENDPOINTS.SARPANCH.WARDS), async ({ request }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;

    const url = new URL(request.url);
    const ward = url.searchParams.get('ward') ?? '04';
    const db = getSarpanchMockDb();
    const combinedComplaints = getCombinedComplaints(db);
    const selectedWard = db.wards.find((w) => w.wardNumber === ward) ?? db.wards[0]!;
    const issues = combinedComplaints.filter((c) => c.wardNumber === selectedWard.wardNumber);
    const updates = db.staffUpdates.filter((u) => u.wardNumber === selectedWard.wardNumber);
    const wardProjects = db.projects.filter((p) => p.wardNumber === selectedWard.wardNumber);

    return jsonOk({
      wards: db.wards,
      selectedWard: {
        ...selectedWard,
        openComplaints: Math.max(
          issues.filter((i) => i.state !== 'RESOLVED').length,
          selectedWard.openComplaints,
        ),
        overdueComplaints: Math.max(
          issues.filter((i) => i.state === 'OVERDUE').length,
          selectedWard.overdueComplaints,
        ),
        activeWorks: Math.max(
          wardProjects.filter((p) => p.status !== 'COMPLETED').length,
          selectedWard.activeWorks,
        ),
      },
      issues,
      updates,
      projects: wardProjects,
    });
  }),

  http.post(apiPattern('/sarpanch/wards/:id/update-request'), async ({ params, request }) => {
    const auth = guardSarpanchActor(request);
    if (auth.errorResponse) return auth.errorResponse;
    const wardNumber = getParamId(params);
    const body = (await request.json().catch(() => ({}))) as {
      complaintId?: string;
      officer?: string;
      message?: string;
    };
    const db = getSarpanchMockDb();
    const created = {
      id: `upd-${Date.now()}`,
      wardNumber,
      title: {
        hi: `कर्मचारी को अपडेट अनुरोध (${body.complaintId ?? 'वार्ड'})`,
        en: `Staff Update Requested (${body.complaintId ?? 'Ward'})`,
      },
      subtitle: {
        hi: `${body.officer ?? 'पंचायत सचिव'} · ${body.message ?? 'अद्यतन जानकारी अपेक्षित'}`,
        en: `${body.officer ?? 'Panchayat Sachiv'} · ${body.message ?? 'Status update expected'}`,
      },
      statusLabel: { hi: 'भेजा गया', en: 'Sent' },
      tone: 'pending' as const,
    };
    db.staffUpdates.unshift(created);
    persistSarpanchMockDb();
    return jsonOk(created, 201);
  }),

  http.get(apiPattern(API_ENDPOINTS.SARPANCH.APPROVALS), async ({ request }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;

    const url = new URL(request.url);
    const status = url.searchParams.get('status') ?? 'PENDING';
    const category = url.searchParams.get('category') ?? 'ALL';
    const priority = url.searchParams.get('priority') ?? 'ALL';
    const ward = url.searchParams.get('ward') ?? 'ALL';
    const search = (url.searchParams.get('search') ?? '').trim().toLowerCase();
    const db = getSarpanchMockDb();

    const counts = {
      PENDING: db.approvals.filter((a) => a.status === 'PENDING').length,
      APPROVED: db.approvals.filter((a) => a.status === 'APPROVED').length,
      RETURNED: db.approvals.filter((a) => a.status === 'RETURNED').length,
    };

    const items = db.approvals.filter((item) => {
      if (status !== 'ALL' && item.status !== status) return false;
      if (category !== 'ALL' && item.category !== category) return false;
      if (priority !== 'ALL' && item.priority !== priority) return false;
      if (ward !== 'ALL' && item.wardNumber !== ward) return false;
      if (search) {
        const hay = `${item.code} ${item.title.hi} ${item.title.en}`.toLowerCase();
        if (!hay.includes(search)) return false;
      }
      return true;
    });

    return jsonOk({ items, counts });
  }),

  http.get(apiPattern('/sarpanch/approvals/:id'), async ({ params }) => {
    const db = getSarpanchMockDb();
    const item = db.approvals.find((a) => a.id === getParamId(params));
    if (!item) return jsonError(404, 'NOT_FOUND', 'Proposal not found');
    return jsonOk(item);
  }),

  http.post(apiPattern('/sarpanch/approvals/:id/decision'), async ({ params, request }) => {
    const auth = guardSarpanchActor(request);
    if (auth.errorResponse) return auth.errorResponse;
    const db = getSarpanchMockDb();
    const item = db.approvals.find((a) => a.id === getParamId(params));
    if (!item) return jsonError(404, 'NOT_FOUND', 'Proposal not found');

    if (item.status !== 'PENDING') {
      return jsonError(400, 'DUPLICATE_DECISION', 'Decision already recorded for this proposal');
    }

    const body = (await request.json().catch(() => ({}))) as {
      decision?: 'APPROVED' | 'RETURNED';
      remarks?: string;
    };

    if (body.decision === 'RETURNED' && !body.remarks?.trim()) {
      return jsonError(400, 'VALIDATION_ERROR', 'Reason is required when returning a proposal');
    }

    const decision = body.decision ?? 'APPROVED';
    item.status = decision;
    item.lastRemarks = body.remarks?.trim() || undefined;
    item.history.unshift({
      id: `hist-${Date.now()}`,
      title:
        decision === 'APPROVED'
          ? { hi: 'सरपंच द्वारा स्वीकृत', en: 'Approved by Sarpanch' }
          : { hi: 'सुधार हेतु सचिव को वापस भेजा', en: 'Returned to Sachiv for Revision' },
      timestampLabel: { hi: 'अभी', en: 'Just now' },
      statusLabel:
        decision === 'APPROVED'
          ? { hi: 'स्वीकृत', en: 'Approved' }
          : { hi: 'वापस भेजा', en: 'Returned' },
      tone: decision === 'APPROVED' ? 'approved' : 'returned',
    });

    db.notifications.unshift({
      id: `sn-dec-${Date.now()}`,
      group: 'TODAY',
      category: 'APPROVALS',
      title:
        decision === 'APPROVED'
          ? { hi: `प्रस्ताव ${item.code} स्वीकृत किया गया`, en: `Proposal ${item.code} Approved` }
          : {
              hi: `प्रस्ताव ${item.code} सचिव को लौटाया गया`,
              en: `Proposal ${item.code} Returned to Sachiv`,
            },
      subtitle: {
        hi: `अभी · ${item.code}`,
        en: `Just now · ${item.code}`,
      },
      actionLabel: { hi: 'विवरण देखें', en: 'View Details' },
      href: `/sarpanch/approvals/${item.id}`,
      tone: decision === 'APPROVED' ? 'blue' : 'amber',
      isRead: false,
    });
    persistSarpanchMockDb();

    return jsonOk(item);
  }),

  http.get(apiPattern(API_ENDPOINTS.SARPANCH.COMPLAINTS), async ({ request }) => {
    const auth = guardSarpanchActor(request);
    if (auth.errorResponse) return auth.errorResponse;
    const url = new URL(request.url);
    const filter = url.searchParams.get('filter') ?? 'ALL';
    const ward = url.searchParams.get('ward') ?? 'ALL';
    const category = url.searchParams.get('category') ?? 'ALL';
    const priority = url.searchParams.get('priority') ?? 'ALL';
    const search = (url.searchParams.get('search') ?? '').trim().toLowerCase();
    const db = getSarpanchMockDb();
    const combined = getCombinedComplaints(db);

    const items = combined.filter((item) => {
      if (filter === 'HIGH_PRIORITY' && item.priority !== 'HIGH') return false;
      if (filter === 'OVERDUE' && item.state !== 'OVERDUE') return false;
      if (filter === 'PENDING_ACTION' && item.state !== 'PENDING_ACTION') return false;
      if (filter === 'IN_PROGRESS' && item.state !== 'IN_PROGRESS') return false;
      if (filter === 'RESOLVED' && item.state !== 'RESOLVED') return false;
      if (filter === 'CONFIDENTIAL' && !item.isConfidential) return false;
      if (ward !== 'ALL' && item.wardNumber !== ward) return false;
      if (priority !== 'ALL' && item.priority !== priority) return false;
      if (category !== 'ALL') {
        const catStr = `${item.category.hi} ${item.category.en}`.toLowerCase();
        if (!catStr.includes(category.toLowerCase())) return false;
      }
      if (search) {
        const hay = `${item.ticketNumber} ${item.title.hi} ${item.title.en}`.toLowerCase();
        if (!hay.includes(search)) return false;
      }
      return true;
    });

    return jsonOk({
      summary: {
        open: combined.filter((c) => c.state !== 'RESOLVED').length,
        highPriority: combined.filter((c) => c.priority === 'HIGH' && c.state !== 'RESOLVED')
          .length,
        overdue: combined.filter((c) => c.state === 'OVERDUE').length,
        resolvedThisMonth: combined.filter((c) => c.state === 'RESOLVED').length,
      },
      items,
    });
  }),

  http.get(apiPattern('/sarpanch/complaints/:id'), async ({ params }) => {
    const db = getSarpanchMockDb();
    const combined = getCombinedComplaints(db);
    const item = combined.find(
      (c) => c.id === getParamId(params) || c.ticketNumber === getParamId(params),
    );
    if (!item) return jsonError(404, 'NOT_FOUND', 'Complaint not found');
    return jsonOk(item);
  }),

  http.post(apiPattern('/sarpanch/complaints/:id/followup'), async ({ params, request }) => {
    const auth = guardSarpanchActor(request);
    if (auth.errorResponse) return auth.errorResponse;
    const db = getSarpanchMockDb();
    const combined = getCombinedComplaints(db);
    const paramId = getParamId(params);
    const item = combined.find(
      (c) => c.id === paramId || c.ticketNumber === paramId,
    );
    if (!item) return jsonError(404, 'NOT_FOUND', 'Complaint not found');

    const body = (await request.json().catch(() => ({}))) as {
      dueDate?: string;
      message?: string;
      status?: 'IN_PROGRESS' | 'RESOLVED';
    };

    const nextStatus = body.status === 'RESOLVED' ? 'RESOLVED' : 'IN_PROGRESS';
    item.timeline.push({
      id: `tl-${Date.now()}`,
      title:
        nextStatus === 'RESOLVED'
          ? { hi: 'सरपंच द्वारा शिकायत निराकृत', en: 'Complaint Resolved by Sarpanch' }
          : { hi: 'सरपंच द्वारा अनुस्मारक भेजा गया', en: 'Reminder Sent by Sarpanch' },
      subtitle: {
        hi: `${body.message || 'मरम्मत की तारीख अपेक्षित'} (${body.dueDate || 'शीघ्र'})`,
        en: `${body.message || 'Repair update requested'} (${body.dueDate || 'ASAP'})`,
      },
      statusLabel:
        nextStatus === 'RESOLVED'
          ? { hi: 'निराकृत', en: 'Resolved' }
          : { hi: 'अनुस्मारक भेजा', en: 'Reminder Sent' },
      tone: nextStatus === 'RESOLVED' ? 'completed' : 'pending',
    });

    if (nextStatus === 'RESOLVED') {
      item.state = 'RESOLVED';
    } else if (item.state === 'PENDING_ACTION') {
      item.state = 'IN_PROGRESS';
    }

    // Synchronize status & timeline back to Citizen mockDb.complaints
    const citizenDb = getMockDb();
    const citizenComplaint = citizenDb.complaints.find(
      (c) => c.id === item.id || c.ticketNumber === item.ticketNumber,
    );
    if (citizenComplaint) {
      citizenComplaint.status = nextStatus;
      citizenComplaint.updatedAt = new Date().toISOString();
      citizenComplaint.statusTimeline.push({
        status: nextStatus,
        timestamp: new Date().toISOString(),
        note: {
          hi: body.message || (nextStatus === 'RESOLVED' ? 'सरपंच द्वारा निराकृत' : 'सरपंच द्वारा कार्रवाई प्रगति पर'),
          en: body.message || (nextStatus === 'RESOLVED' ? 'Resolved by Sarpanch' : 'Action in progress by Sarpanch'),
        },
      });
      citizenDb.notifications.unshift({
        id: `ntf-cmp-${Date.now()}`,
        userId: citizenComplaint.citizenId,
        category: 'COMPLAINT',
        title: {
          hi: `शिकायत ${citizenComplaint.ticketNumber} अपडेट`,
          en: `Complaint ${citizenComplaint.ticketNumber} Updated`,
        },
        message: {
          hi: body.message || 'आपकी शिकायत की स्थिति अपडेट की गई है।',
          en: body.message || 'Your complaint status has been updated.',
        },
        isRead: false,
        createdAt: new Date().toISOString(),
        targetRoute: `/complaints/${citizenComplaint.id}`,
      });
      persistMockDb();
    }
    persistSarpanchMockDb();

    return jsonOk(item);
  }),

  http.get(apiPattern(API_ENDPOINTS.SARPANCH.PROJECTS), async ({ request }) => {
    const url = new URL(request.url);
    const filter = url.searchParams.get('filter') ?? 'ALL';
    const ward = url.searchParams.get('ward') ?? 'ALL';
    const search = (url.searchParams.get('search') ?? '').trim().toLowerCase();
    const db = getSarpanchMockDb();

    const items = db.projects.filter((project) => {
      if (filter !== 'ALL' && project.status !== filter) return false;
      if (ward !== 'ALL' && project.wardNumber !== ward) return false;
      if (search) {
        const hay = `${project.code} ${project.title.hi} ${project.title.en}`.toLowerCase();
        if (!hay.includes(search)) return false;
      }
      return true;
    });

    return jsonOk({
      summary: {
        total: db.projects.length,
        active: db.projects.filter((p) => p.status === 'ACTIVE').length,
        delayed: db.projects.filter((p) => p.status === 'DELAYED').length,
        completed: db.projects.filter((p) => p.status === 'COMPLETED').length,
      },
      items,
    });
  }),

  http.get(apiPattern('/sarpanch/projects/:id'), async ({ params }) => {
    const db = getSarpanchMockDb();
    const item = db.projects.find((p) => p.id === getParamId(params));
    if (!item) return jsonError(404, 'NOT_FOUND', 'Project not found');
    return jsonOk(item);
  }),

  http.post(apiPattern('/sarpanch/projects/:id/remark'), async ({ params, request }) => {
    const auth = guardSarpanchActor(request);
    if (auth.errorResponse) return auth.errorResponse;
    const db = getSarpanchMockDb();
    const item = db.projects.find((p) => p.id === getParamId(params));
    if (!item) return jsonError(404, 'NOT_FOUND', 'Project not found');

    const body = (await request.json().catch(() => ({}))) as {
      text?: string;
      kind?: 'DELAY' | 'UPDATE_REQUEST';
    };

    item.remarks.unshift({
      id: `rem-${Date.now()}`,
      text: body.text?.trim() || 'समीक्षा टिप्पणी दर्ज',
      kind: body.kind ?? 'UPDATE_REQUEST',
      createdAt: new Date().toISOString(),
    });
    if (body.kind === 'DELAY' && item.status !== 'DELAYED') {
      item.status = 'DELAYED';
    }
    persistSarpanchMockDb();
    return jsonOk(item);
  }),

  http.get(apiPattern(API_ENDPOINTS.SARPANCH.BUDGET), async ({ request }) => {
    const url = new URL(request.url);
    const fy = url.searchParams.get('fy') ?? '2026-27';
    const category = url.searchParams.get('category') ?? 'ALL';
    const db = getSarpanchMockDb();

    const multiplier = fy === '2025-26' ? 0.9 : 1;
    const heads = (
      category === 'ALL' ? db.budgetHeads : db.budgetHeads.filter((h) => h.id === category)
    ).map((h) => ({
      ...h,
      allocatedLakhs: Number((h.allocatedLakhs * multiplier).toFixed(1)),
      spentLakhs: Number((h.spentLakhs * multiplier).toFixed(1)),
    }));

    const sanctionedLakhs = Number(heads.reduce((acc, h) => acc + h.allocatedLakhs, 0).toFixed(1));
    const spentLakhs = Number(heads.reduce((acc, h) => acc + h.spentLakhs, 0).toFixed(1));
    const remainingLakhs = Number(Math.max(0, sanctionedLakhs - spentLakhs).toFixed(1));
    const utilizationPercent =
      sanctionedLakhs > 0 ? Math.round((spentLakhs / sanctionedLakhs) * 100) : 0;

    return jsonOk({
      sanctionedLakhs,
      spentLakhs,
      remainingLakhs,
      utilizationPercent,
      heads,
      reconciliations: db.reconciliations,
    });
  }),

  http.get(apiPattern(API_ENDPOINTS.SARPANCH.BUDGET_RECONCILIATION), async ({ request }) => {
    const url = new URL(request.url);
    const id = url.searchParams.get('id') ?? 'WB-04';
    const db = getSarpanchMockDb();
    const item = db.reconciliations.find((r) => r.id === id) ?? db.reconciliations[0]!;
    return jsonOk(item);
  }),

  http.post(apiPattern(API_ENDPOINTS.SARPANCH.BUDGET_RECONCILIATION), async ({ request }) => {
    const auth = guardSarpanchActor(request);
    if (auth.errorResponse) return auth.errorResponse;
    const body = (await request.json().catch(() => ({}))) as {
      id?: string;
      subject?: string;
      reason?: string;
      dueDate?: string;
      action?: 'REQUEST' | 'COMPLETE';
    };
    const db = getSarpanchMockDb();
    const item =
      db.reconciliations.find((r) => r.id === (body.id ?? 'WB-04')) ?? db.reconciliations[0]!;

    if (!body.reason?.trim() || body.reason.trim().length < 5) {
      return jsonError(400, 'VALIDATION_ERROR', 'Remark of at least 5 characters is required');
    }

    item.status = body.action === 'COMPLETE' ? 'MATCHED' : 'REQUESTED';
    item.requests.unshift({
      id: `rec-${Date.now()}`,
      subject:
        body.subject?.trim() ||
        (body.action === 'COMPLETE' ? 'समीक्षा पूर्ण चिह्नित' : 'बिल मिलान जांच अनुरोध'),
      reason: body.reason.trim(),
      dueDate: body.dueDate?.trim() || '21 दिसंबर 2026',
      createdAt: new Date().toISOString(),
    });
    persistSarpanchMockDb();
    return jsonOk(item, 201);
  }),

  http.get(apiPattern(API_ENDPOINTS.SARPANCH.GRAM_SABHA), async () => {
    const db = getSarpanchMockDb();
    return jsonOk({ meetings: db.gramSabhaMeetings });
  }),

  http.get(apiPattern('/sarpanch/gram-sabha/:id'), async ({ params }) => {
    const db = getSarpanchMockDb();
    const meeting =
      db.gramSabhaMeetings.find((m) => m.id === getParamId(params)) ?? db.gramSabhaMeetings[0]!;
    return jsonOk(meeting);
  }),

  http.post(apiPattern('/sarpanch/gram-sabha/:id/agenda'), async ({ params, request }) => {
    const auth = guardSarpanchActor(request);
    if (auth.errorResponse) return auth.errorResponse;
    const db = getSarpanchMockDb();
    const meeting =
      db.gramSabhaMeetings.find((m) => m.id === getParamId(params)) ?? db.gramSabhaMeetings[0]!;
    const body = (await request.json().catch(() => ({}))) as {
      title?: string;
      wardNumber?: string;
      description?: string;
    };
    const nextOrder = String(meeting.agendaItems.length + 1).padStart(2, '0');
    meeting.agendaItems.push({
      id: `ag-${Date.now()}`,
      order: nextOrder,
      title: {
        hi: body.title?.trim() || 'नया चर्चा विषय',
        en: body.title?.trim() || 'New Agenda Topic',
      },
      subtitle: {
        hi: body.description?.trim() || 'सरपंच द्वारा जोड़ा गया चर्चा बिंदु',
        en: body.description?.trim() || 'Topic added by Sarpanch',
      },
      wardNumber: body.wardNumber ?? 'ALL',
      durationMinutes: 15,
    });
    persistSarpanchMockDb();
    return jsonOk(meeting, 201);
  }),

  http.post(apiPattern('/sarpanch/gram-sabha/:id/minutes'), async ({ params, request }) => {
    const auth = guardSarpanchActor(request);
    if (auth.errorResponse) return auth.errorResponse;
    const db = getSarpanchMockDb();
    const meeting =
      db.gramSabhaMeetings.find((m) => m.id === getParamId(params)) ?? db.gramSabhaMeetings[1]!;
    const body = (await request.json().catch(() => ({}))) as {
      message?: string;
      confirm?: boolean;
    };
    meeting.minutesRemarks.unshift({
      id: `min-${Date.now()}`,
      message: body.message?.trim() || 'कार्यवृत्त समीक्षा दर्ज',
      confirmed: Boolean(body.confirm),
      createdAt: new Date().toISOString(),
    });
    persistSarpanchMockDb();
    return jsonOk(meeting);
  }),

  http.get(apiPattern(API_ENDPOINTS.SARPANCH.NOTICES), async ({ request }) => {
    const auth = guardSarpanchActor(request);
    if (auth.errorResponse) return auth.errorResponse;
    const url = new URL(request.url);
    const status = url.searchParams.get('status') ?? 'ALL';
    const category = url.searchParams.get('category') ?? 'ALL';
    const search = (url.searchParams.get('search') ?? '').trim().toLowerCase();
    const db = getSarpanchMockDb();

    const items = db.notices.filter((notice) => {
      if (status !== 'ALL' && notice.status !== status) return false;
      if (category !== 'ALL') {
        const hayCat = `${notice.categoryLabel.hi} ${notice.categoryLabel.en}`.toLowerCase();
        if (!hayCat.includes(category.toLowerCase())) return false;
      }
      if (search) {
        const hay = `${notice.code} ${notice.title.hi} ${notice.title.en}`.toLowerCase();
        if (!hay.includes(search)) return false;
      }
      return true;
    });

    return jsonOk({
      counts: {
        DRAFT: db.notices.filter((n) => n.status === 'DRAFT').length,
        CORRECTION_PENDING: db.notices.filter((n) => n.status === 'CORRECTION_PENDING').length,
        REVIEWED: db.notices.filter((n) => n.status === 'REVIEWED').length,
        PUBLISHED: db.notices.filter((n) => n.status === 'PUBLISHED').length,
      },
      items,
    });
  }),

  http.get(apiPattern('/sarpanch/notices/:id'), async ({ params }) => {
    const db = getSarpanchMockDb();
    const item = db.notices.find((n) => n.id === getParamId(params));
    if (!item) return jsonError(404, 'NOT_FOUND', 'Notice not found');
    return jsonOk(item);
  }),

  http.post(apiPattern(API_ENDPOINTS.SARPANCH.NOTICES), async ({ request }) => {
    const auth = guardSarpanchActor(request);
    if (auth.errorResponse) return auth.errorResponse;
    const body = (await request.json().catch(() => ({}))) as {
      titleHi?: string;
      titleEn?: string;
      descriptionHi?: string;
      descriptionEn?: string;
      category?: string;
      publish?: boolean;
      isPinned?: boolean;
    };
    const titleHi = (body.titleHi ?? '').trim();
    if (titleHi.length < 3) {
      return jsonError(422, 'VALIDATION_ERROR', 'errors.api.validation', {
        titleHi: ['validation.minLength'],
      });
    }
    const db = getSarpanchMockDb();
    const nowIso = new Date().toISOString();
    const id = `not-sar-${Date.now()}`;
    const code = `NOT-${String(db.notices.length + 1).padStart(3, '0')}`;
    const publishNow = body.publish !== false;
    const created = {
      id,
      code,
      title: { hi: titleHi, en: (body.titleEn ?? titleHi).trim() },
      categoryLabel: { hi: body.category || 'सामान्य सूचना', en: body.category || 'GENERAL' },
      wardLabel: { hi: 'सभी वार्ड', en: 'All Wards' },
      dateLabel: { hi: nowIso.slice(0, 10), en: nowIso.slice(0, 10) },
      citizenPreviewBody: {
        hi: body.descriptionHi?.trim() || titleHi,
        en: body.descriptionEn?.trim() || (body.titleEn ?? titleHi).trim(),
      },
      issueDateLabel: { hi: nowIso.slice(0, 10), en: nowIso.slice(0, 10) },
      durationLabel: { hi: '30 दिन', en: '30 Days' },
      affectedArea: { hi: 'ग्राम पंचायत उमरवाड़ा', en: 'Umarwada Gram Panchayat' },
      status: publishNow ? ('PUBLISHED' as const) : ('DRAFT' as const),
      suggestions: [],
    };
    db.notices.unshift(created);
    if (publishNow) {
      const citizenDb = getMockDb();
      citizenDb.notices.unshift({
        id,
        title: created.title,
        summary: created.citizenPreviewBody,
        body: created.citizenPreviewBody,
        category: (body.category as 'GENERAL') || 'GENERAL',
        publishedAt: nowIso,
        issuedBy: { hi: auth.user.fullName, en: auth.user.fullName },
        attachmentType: 'NONE',
        isPinned: Boolean(body.isPinned),
      });
      persistMockDb();
    }
    persistSarpanchMockDb();
    return jsonOk(created, 201);
  }),

  http.post(apiPattern('/sarpanch/notices/:id/review'), async ({ params, request }) => {
    const auth = guardSarpanchActor(request);
    if (auth.errorResponse) return auth.errorResponse;
    const db = getSarpanchMockDb();
    const item = db.notices.find((n) => n.id === getParamId(params));
    if (!item) return jsonError(404, 'NOT_FOUND', 'Notice not found');

    const body = (await request.json().catch(() => ({}))) as {
      action?: 'CORRECTION' | 'COMPLETE' | 'PUBLISH';
      suggestion?: string;
    };

    const action = body.action ?? 'COMPLETE';
    item.status =
      action === 'PUBLISH'
        ? 'PUBLISHED'
        : action === 'COMPLETE'
          ? 'REVIEWED'
          : 'CORRECTION_PENDING';
    if (body.suggestion?.trim()) {
      item.suggestions.unshift({
        id: `sug-${Date.now()}`,
        text: body.suggestion.trim(),
        action: action === 'PUBLISH' ? 'COMPLETE' : action,
        createdAt: new Date().toISOString(),
      });
    }
    if (item.status === 'PUBLISHED') {
      const citizenDb = getMockDb();
      if (!citizenDb.notices.some((n) => n.id === item.id)) {
        citizenDb.notices.unshift({
          id: item.id,
          title: item.title,
          summary: item.citizenPreviewBody,
          body: item.citizenPreviewBody,
          category: 'GENERAL',
          publishedAt: new Date().toISOString(),
          issuedBy: { hi: auth.user.fullName, en: auth.user.fullName },
          attachmentType: 'NONE',
          isPinned: false,
        });
        persistMockDb();
      }
    }
    persistSarpanchMockDb();
    return jsonOk(item);
  }),

  http.get(apiPattern(API_ENDPOINTS.SARPANCH.REPORTS), async ({ request }) => {
    const url = new URL(request.url);
    const ward = url.searchParams.get('ward') ?? 'ALL';
    const moduleKind = url.searchParams.get('module') ?? 'COMPLAINTS';
    const period = url.searchParams.get('period') ?? 'DEC-2026';
    const db = getSarpanchMockDb();
    const combinedComplaints = getCombinedComplaints(db);

    const wardBreakdown = ward === 'ALL' ? db.wards : db.wards.filter((w) => w.wardNumber === ward);

    const filteredComplaints = combinedComplaints.filter(
      (c) => ward === 'ALL' || c.wardNumber === ward,
    );
    const filteredProjects = db.projects.filter((p) => ward === 'ALL' || p.wardNumber === ward);
    const filteredApprovals = db.approvals.filter((a) => ward === 'ALL' || a.wardNumber === ward);

    let tableRows: SarpanchReportTableRow[] = [];

    if (moduleKind === 'WORKS') {
      tableRows = filteredProjects.map((p) => ({
        id: p.id,
        code: p.code,
        label: p.title,
        metricPrimary: `₹${p.spentLakhs}L / ₹${p.sanctionedLakhs}L`,
        metricSecondary: `${p.actualPercent}%`,
        statusLabel:
          p.status === 'DELAYED'
            ? { hi: `${p.delayDays} दिन देरी`, en: `${p.delayDays}d Delayed` }
            : p.status === 'COMPLETED'
              ? { hi: 'पूर्ण', en: 'Completed' }
              : { hi: 'चालू', en: 'Active' },
        tone:
          p.status === 'DELAYED'
            ? 'returned'
            : p.status === 'COMPLETED'
              ? 'completed'
              : ('inProgress' as never),
      }));
    } else if (moduleKind === 'APPROVALS') {
      tableRows = filteredApprovals.map((a) => ({
        id: a.id,
        code: a.code,
        label: a.title,
        metricPrimary: a.amountFormatted,
        metricSecondary: `वार्ड ${a.wardNumber}`,
        statusLabel:
          a.status === 'APPROVED'
            ? { hi: 'स्वीकृत', en: 'Approved' }
            : a.status === 'RETURNED'
              ? { hi: 'वापस भेजा', en: 'Returned' }
              : { hi: 'लंबित', en: 'Pending' },
        tone:
          a.status === 'APPROVED' ? 'approved' : a.status === 'RETURNED' ? 'returned' : 'pending',
      }));
    } else if (moduleKind === 'BUDGET') {
      tableRows = db.budgetHeads.map((h) => ({
        id: h.id,
        code: h.id,
        label: h.name,
        metricPrimary: `₹${h.spentLakhs}L / ₹${h.allocatedLakhs}L`,
        metricSecondary: `${h.percent}%`,
        statusLabel:
          h.percent >= 80 ? { hi: 'उच्च उपयोग', en: 'High Use' } : { hi: 'संतुलित', en: 'On Track' },
        tone: h.percent >= 80 ? 'returned' : 'approved',
      }));
    } else if (moduleKind === 'GRAM_SABHA') {
      tableRows = db.gramSabhaMeetings.map((m) => ({
        id: m.id,
        code: m.code,
        label: m.title,
        metricPrimary: `${m.agendaItems.length} विषय`,
        metricSecondary: `${m.decisionsCount} निर्णय`,
        statusLabel:
          m.status === 'UPCOMING' ? { hi: 'आगामी', en: 'Upcoming' } : { hi: 'संपन्न', en: 'Past' },
        tone: m.status === 'UPCOMING' ? 'info' : 'completed',
      }));
    } else if (moduleKind === 'NOTICES') {
      tableRows = db.notices.map((n) => ({
        id: n.id,
        code: n.code,
        label: n.title,
        metricPrimary: n.wardLabel.hi,
        metricSecondary: n.dateLabel.hi,
        statusLabel:
          n.status === 'PUBLISHED'
            ? { hi: 'प्रकाशित', en: 'Published' }
            : n.status === 'REVIEWED'
              ? { hi: 'समीक्षित', en: 'Reviewed' }
              : { hi: 'प्रारूप', en: 'Draft' },
        tone:
          n.status === 'PUBLISHED' ? 'completed' : n.status === 'REVIEWED' ? 'approved' : 'pending',
      }));
    } else {
      // COMPLAINTS / WARDS summary rows
      tableRows = wardBreakdown.map((w) => ({
        id: `ward-${w.wardNumber}`,
        code: `वार्ड ${w.wardNumber}`,
        label: w.representativeName,
        metricPrimary: `${w.openComplaints} खुली`,
        metricSecondary: `${w.overdueComplaints} विलंबित • ${w.activeWorks} कार्य`,
        statusLabel:
          w.overdueComplaints > 0
            ? { hi: 'ध्यान अपेक्षित', en: 'Needs Attention' }
            : { hi: 'संतुलित', en: 'Normal' },
        tone: w.overdueComplaints > 0 ? 'returned' : 'approved',
      }));
    }

    const periodShift = period === 'NOV-2026' ? -2 : 0;

    return jsonOk({
      summary: {
        previouslyOpen: Math.max(4, 17 + periodShift),
        newComplaints: Math.max(
          5,
          filteredComplaints.length + (ward === 'ALL' ? 34 : 4) + periodShift,
        ),
        resolved: Math.max(
          3,
          filteredComplaints.filter((c) => c.state === 'RESOLVED').length + 31 + periodShift,
        ),
        currentlyOpen: filteredComplaints.filter((c) => c.state !== 'RESOLVED').length,
      },
      monthlyComplaints: db.monthlyComplaints,
      wardBreakdown,
      tableRows,
    });
  }),

  http.get(apiPattern(API_ENDPOINTS.SARPANCH.NOTIFICATIONS), async ({ request }) => {
    const url = new URL(request.url);
    const tab = url.searchParams.get('tab') ?? 'ALL';
    const category = url.searchParams.get('category') ?? 'ALL';
    const db = getSarpanchMockDb();
    const items = db.notifications.filter((n) => {
      if (tab === 'UNREAD' && n.isRead) return false;
      if (category !== 'ALL' && n.category !== category) return false;
      return true;
    });
    const unreadCount = db.notifications.filter((n) => !n.isRead).length;
    return jsonOk({ items, unreadCount });
  }),

  http.patch(apiPattern('/sarpanch/notifications/:id/read'), async ({ params }) => {
    const db = getSarpanchMockDb();
    const item = db.notifications.find((n) => n.id === getParamId(params));
    if (item) item.isRead = true;
    return jsonOk({ success: true });
  }),

  http.post(apiPattern(API_ENDPOINTS.SARPANCH.NOTIFICATIONS_READ_ALL), async () => {
    const db = getSarpanchMockDb();
    for (const item of db.notifications) {
      item.isRead = true;
    }
    return jsonOk({ success: true });
  }),

  http.get(apiPattern(API_ENDPOINTS.SARPANCH.PROFILE), async ({ request }) => {
    const db = getSarpanchMockDb();
    const citizenDb = getMockDb();
    const auth = resolveAuthenticatedActor(request);
    if (auth.errorStatus) {
      return jsonError(
        auth.errorStatus,
        auth.errorStatus === 401 ? 'UNAUTHORIZED' : 'FORBIDDEN',
        auth.errorKey!,
      );
    }
    const actor = auth.user;
    if (actor.role !== USER_ROLES.SARPANCH && actor.role !== USER_ROLES.TAVQEN_ADMIN) {
      return jsonError(403, 'FORBIDDEN', 'errors.api.forbidden');
    }

    const storedPhoto = getStoredRepresentativePhoto(
      actor.panchayatId || citizenDb.village.id,
      USER_ROLES.SARPANCH,
      actor.id,
    );

    return jsonOk({
      ...db.profile,
      userId: actor.id,
      loginId: actor.loginId,
      fullName: actor.fullName,
      designation: actor.designation
        ? { hi: actor.designation, en: actor.designation }
        : db.profile.designation,
      panchayatId: actor.panchayatId,
      villageName: actor.panchayatName
        ? { hi: actor.panchayatName, en: actor.panchayatName }
        : db.profile.villageName,
      districtState:
        actor.district && actor.state
          ? { hi: `${actor.district}, ${actor.state}`, en: `${actor.district}, ${actor.state}` }
          : db.profile.districtState,
      maskedMobile: actor.maskedMobile,
      email: actor.email ?? null,
      officialEmail: actor.officialEmail ?? actor.email ?? null,
      officeHours: actor.officeHours ?? '10:30 AM - 02:00 PM',
      officerCode: actor.loginId,
      status: actor.status,
      createdAt: actor.createdAt,
      lastUpdatedAt: actor.updatedAt,
      profileImageUrl: storedPhoto ?? actor.avatarUrl ?? null,
    });
  }),

  http.patch(apiPattern(API_ENDPOINTS.SARPANCH.PROFILE), async ({ request }) => {
    const db = getSarpanchMockDb();
    const citizenDb = getMockDb();
    const identityDb = getIdentityMockDb();
    const auth = resolveAuthenticatedActor(request);
    if (auth.errorStatus) {
      return jsonError(
        auth.errorStatus,
        auth.errorStatus === 401 ? 'UNAUTHORIZED' : 'FORBIDDEN',
        auth.errorKey!,
      );
    }
    const actor = auth.user;
    if (actor.role !== USER_ROLES.SARPANCH && actor.role !== USER_ROLES.TAVQEN_ADMIN) {
      return jsonError(403, 'FORBIDDEN', 'errors.api.forbidden');
    }

    const body = (await request.json().catch(() => ({}))) as Partial<
      typeof db.profile.notifications
    > & {
      fullName?: string;
      officeHours?: string;
      officialEmail?: string;
      [key: string]: unknown;
    };

    const immutableFields = ['id', 'userId', 'role', 'panchayatId', 'loginId', 'officerCode', 'createdAt'];
    if (immutableFields.some((field) => field in body && body[field] !== undefined)) {
      return jsonError(403, 'FORBIDDEN', 'errors.api.forbidden');
    }

    const { fullName, officeHours, officialEmail, ...notifUpdates } = body;
    db.profile.notifications = {
      ...db.profile.notifications,
      ...(notifUpdates as Partial<typeof db.profile.notifications>),
    };

    const nowIso = new Date().toISOString();
    const identityTarget = findIdentityUserById(actor.id);
    const nextFullName =
      fullName !== undefined && fullName.trim().length >= 2 ? fullName.trim() : actor.fullName;
    const nextOfficeHours =
      officeHours !== undefined ? officeHours.trim() : actor.officeHours ?? '10:30 AM - 02:00 PM';
    const nextOfficialEmail =
      officialEmail !== undefined
        ? officialEmail.trim().toLowerCase() || null
        : actor.officialEmail ?? actor.email ?? null;

    if (identityTarget) {
      identityTarget.fullName = nextFullName;
      identityTarget.officeHours = nextOfficeHours;
      identityTarget.officialEmail = nextOfficialEmail;
      identityTarget.updatedAt = nowIso;
    }
    const existingCitizen = citizenDb.users[actor.id];
    if (existingCitizen) {
      citizenDb.users[actor.id] = {
        ...existingCitizen,
        fullName: nextFullName,
        officeHours: nextOfficeHours,
        officialEmail: nextOfficialEmail,
        updatedAt: nowIso,
      };
    }

    const hasEarlierSarpanch = identityDb.users.some(
      (u) =>
        u.id !== actor.id &&
        u.role === USER_ROLES.SARPANCH &&
        u.panchayatId === actor.panchayatId &&
        u.status === 'ACTIVE' &&
        u.createdAt < actor.createdAt,
    );
    if (!hasEarlierSarpanch) {
      const member = citizenDb.members.find((m) => m.role === USER_ROLES.SARPANCH);
      if (member) {
        member.fullName = nextFullName;
        member.officeHours = nextOfficeHours;
      }
    }

    persistIdentityMockDb();

    const storedPhoto = getStoredRepresentativePhoto(
      actor.panchayatId || citizenDb.village.id,
      USER_ROLES.SARPANCH,
      actor.id,
    );
    return jsonOk({
      ...db.profile,
      userId: actor.id,
      loginId: actor.loginId,
      fullName: nextFullName,
      maskedMobile: actor.maskedMobile,
      email: actor.email ?? null,
      officialEmail: nextOfficialEmail,
      officeHours: nextOfficeHours,
      officerCode: actor.loginId,
      status: actor.status,
      createdAt: actor.createdAt,
      lastUpdatedAt: nowIso,
      profileImageUrl: storedPhoto ?? actor.avatarUrl ?? null,
    });
  }),

  http.post(apiPattern(API_ENDPOINTS.SARPANCH.PROFILE_PHOTO), async ({ request }) => {
    const auth = resolveAuthenticatedActor(request);
    if (auth.errorStatus) {
      return jsonError(
        auth.errorStatus,
        auth.errorStatus === 401 ? 'UNAUTHORIZED' : 'FORBIDDEN',
        auth.errorKey!,
      );
    }
    const actor = auth.user;
    if (actor.role !== USER_ROLES.SARPANCH && actor.role !== USER_ROLES.TAVQEN_ADMIN) {
      return jsonError(403, 'FORBIDDEN', 'errors.api.forbidden');
    }

    const formData = await request.formData().catch(() => null);
    const file = formData?.get('photo');
    if (
      !file ||
      typeof file === 'string' ||
      typeof (file as Blob).arrayBuffer !== 'function'
    ) {
      return jsonError(422, 'VALIDATION_ERROR', 'errors.api.validation', {
        photo: ['validation.required'],
      });
    }

    const validated = await validateAndEncodeUploadedPhoto(file as File);
    if (!validated.ok) {
      const errorKey =
        validated.error === 'FILE_TOO_LARGE'
          ? 'validation.fileTooLarge'
          : 'validation.unsupportedFileType';
      return jsonError(422, 'VALIDATION_ERROR', errorKey, { photo: [errorKey] });
    }

    const db = getSarpanchMockDb();
    const citizenDb = getMockDb();
    const identityDb = getIdentityMockDb();
    const hasEarlierSarpanch = identityDb.users.some(
      (u) =>
        u.id !== actor.id &&
        u.role === USER_ROLES.SARPANCH &&
        u.panchayatId === actor.panchayatId &&
        u.status === 'ACTIVE' &&
        u.createdAt < actor.createdAt,
    );
    const syncRoleDirectory = !hasEarlierSarpanch;

    await saveStoredRepresentativePhoto({
      villageId: citizenDb.village.id,
      role: USER_ROLES.SARPANCH,
      userId: actor.id,
      syncRoleDirectory,
      profileImageUrl: validated.dataUrl,
      mimeType: validated.mimeType,
      fileSizeBytes: validated.fileSizeBytes,
      updatedBy: actor.id,
    });

    if (syncRoleDirectory) {
      const member = citizenDb.members.find((m) => m.role === USER_ROLES.SARPANCH);
      if (member) {
        member.profileImageUrl = validated.dataUrl;
      }
    }

    const identityActor = findIdentityUserById(actor.id);
    if (identityActor) {
      identityActor.avatarUrl = validated.dataUrl;
      identityActor.updatedAt = new Date().toISOString();
    }
    const citizenRecordUpload = citizenDb.users[actor.id];
    if (citizenRecordUpload) {
      citizenRecordUpload.avatarUrl = validated.dataUrl;
    }
    persistIdentityMockDb();

    return jsonOk({
      ...db.profile,
      userId: actor.id,
      loginId: actor.loginId,
      fullName: actor.fullName,
      email: actor.email ?? null,
      officialEmail: actor.officialEmail ?? actor.email ?? null,
      profileImageUrl: validated.dataUrl,
    });
  }),

  http.delete(apiPattern(API_ENDPOINTS.SARPANCH.PROFILE_PHOTO), async ({ request }) => {
    const auth = resolveAuthenticatedActor(request);
    if (auth.errorStatus) {
      return jsonError(
        auth.errorStatus,
        auth.errorStatus === 401 ? 'UNAUTHORIZED' : 'FORBIDDEN',
        auth.errorKey!,
      );
    }
    const actor = auth.user;
    if (actor.role !== USER_ROLES.SARPANCH && actor.role !== USER_ROLES.TAVQEN_ADMIN) {
      return jsonError(403, 'FORBIDDEN', 'errors.api.forbidden');
    }

    const db = getSarpanchMockDb();
    const citizenDb = getMockDb();
    const identityDb = getIdentityMockDb();
    const hasEarlierSarpanch = identityDb.users.some(
      (u) =>
        u.id !== actor.id &&
        u.role === USER_ROLES.SARPANCH &&
        u.panchayatId === actor.panchayatId &&
        u.status === 'ACTIVE' &&
        u.createdAt < actor.createdAt,
    );
    const syncRoleDirectory = !hasEarlierSarpanch;

    await deleteStoredRepresentativePhoto(
      citizenDb.village.id,
      USER_ROLES.SARPANCH,
      actor.id,
      syncRoleDirectory,
    );
    if (syncRoleDirectory) {
      const member = citizenDb.members.find((m) => m.role === USER_ROLES.SARPANCH);
      if (member) {
        member.profileImageUrl = null;
      }
    }

    const identityActor = findIdentityUserById(actor.id);
    if (identityActor) {
      identityActor.avatarUrl = undefined;
      identityActor.updatedAt = new Date().toISOString();
    }
    const citizenRecordRemove = citizenDb.users[actor.id];
    if (citizenRecordRemove) {
      citizenRecordRemove.avatarUrl = undefined;
    }
    persistIdentityMockDb();

    return jsonOk({
      ...db.profile,
      userId: actor.id,
      loginId: actor.loginId,
      fullName: actor.fullName,
      email: actor.email ?? null,
      officialEmail: actor.officialEmail ?? actor.email ?? null,
      profileImageUrl: null,
    });
  }),
];
