import { http } from 'msw';
import { getMockDb, persistMockDb } from '@/mocks/data/mock-db';
import { persistSarpanchMockDb } from '@/features/sarpanch/data/sarpanch-mock-db';
import {
  findIdentityUserById,
  getIdentityMockDb,
  persistIdentityMockDb,
  resolveAuthenticatedActor,
} from '@/mocks/data/users';
import { applySimulationMode, resolveSimulationMode } from '@/mocks/fixtures/simulation';
import {
  deleteStoredRepresentativePhoto,
  getStoredRepresentativePhoto,
  saveStoredRepresentativePhoto,
  validateAndEncodeUploadedPhoto,
} from '@/mocks/persistence/profile-photo-store';
import { apiPattern, getRouteParam, jsonError, jsonOk } from '@/mocks/utils/mock-helpers';
import { API_ENDPOINTS } from '@/services/api/endpoints';
import type { Permission, UserRole } from '@/types';
import { USER_ROLES } from '@/types';
import type { PortalProfileState } from '@/features/portals/types';
import {
  findRecordForRole,
  getCombinedRecordsForRoleModule,
  getCrossRoleMockDb,
  persistCrossRoleMockDb,
  syncCitizenAndSarpanchOnAction,
} from '@/features/portals/data/cross-role-mock-db';
import { getPortalMetaBySlug, PORTAL_ROLE_METADATA } from '@/features/portals/role-metadata';
import type {
  PortalBadgeTone,
  PortalModuleRecord,
  PortalRoleSlug,
} from '@/features/portals/types';

function isValidRoleSlug(value: string): value is PortalRoleSlug {
  return value in PORTAL_ROLE_METADATA;
}

const VALID_TONES = new Set<PortalBadgeTone>([
  'pending',
  'approved',
  'inProgress',
  'completed',
  'rejected',
  'returned',
  'info',
]);

function pushAudit(
  actorName: string,
  actorRole: UserRole,
  action: string,
  target: string,
  module: string,
) {
  const db = getCrossRoleMockDb();
  db.auditLogs.unshift({
    id: `aud-${Date.now()}-${Math.floor(Math.random() * 100)}`,
    timestamp: new Date().toISOString(),
    actorName,
    actorRole,
    action,
    target,
    module,
    result: 'SUCCESS',
  });
}

function pushRoleNotification(
  roleSlug: PortalRoleSlug,
  titleHi: string,
  titleEn: string,
  msgHi: string,
  msgEn: string,
  targetHref: string,
) {
  const db = getCrossRoleMockDb();
  db.notifications.unshift({
    id: `p-ntf-${Date.now()}-${Math.floor(Math.random() * 100)}`,
    roleSlug,
    title: { hi: titleHi, en: titleEn },
    message: { hi: msgHi, en: msgEn },
    category: 'WORKFLOW',
    createdAt: new Date().toISOString(),
    isRead: false,
    targetHref,
  });
}

function guardPortalActor(
  request: Request,
  slug: PortalRoleSlug,
):
  | { user: import('@/types').User; errorResponse: null }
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
  const meta = getPortalMetaBySlug(slug);
  if (auth.user.role !== meta.role && auth.user.role !== USER_ROLES.TAVQEN_ADMIN) {
    return {
      user: null,
      errorResponse: jsonError(403, 'FORBIDDEN', 'errors.api.forbidden'),
    };
  }
  return { user: auth.user, errorResponse: null };
}

export const portalsHandlers = [
  http.get(apiPattern('/portals/:roleSlug/dashboard'), async ({ params, request }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;

    const slug = getRouteParam(params, 'roleSlug', 0);
    if (!isValidRoleSlug(slug)) {
      return jsonError(404, 'NOT_FOUND', 'errors.api.notFound');
    }

    const db = getCrossRoleMockDb();
    const meta = getPortalMetaBySlug(slug);
    const allRecords = db.recordsByRole[slug];
    const moduleSlugs = meta.navItems
      .filter((item) => !['dashboard', 'notifications', 'profile', 'settings'].includes(item.moduleSlug))
      .slice(0, 4);

    const tones: Array<'blue' | 'lavender' | 'peach' | 'yellow'> = ['blue', 'lavender', 'peach', 'yellow'];
    const identityDb = getIdentityMockDb();
    const stats = moduleSlugs.map((item, idx) => {
      const count = getCombinedRecordsForRoleModule(slug, item.moduleSlug).length;
      let resolvedValue = item.moduleSlug === 'attendance' ? db.attendanceEntries.length : count;
      if (slug === 'admin') {
        if (item.moduleSlug === 'users') {
          resolvedValue = identityDb.users.filter((u) => u.role !== USER_ROLES.CITIZEN).length;
        } else if (item.moduleSlug === 'panchayats') {
          resolvedValue = identityDb.panchayats.length;
        } else if (item.moduleSlug === 'roles') {
          resolvedValue = db.adminPermissions.length;
        } else if (item.moduleSlug === 'villages') {
          resolvedValue = db.villageConfig.totalWards;
        }
      }
      return {
        id: item.id,
        label: { hi: item.labelHi, en: item.labelEn },
        value: resolvedValue,
        tone: tones[idx % tones.length] ?? 'blue',
        href: item.href,
      };
    });

    const pendingCount = allRecords.filter(
      (r) =>
        r.statusTone === 'pending' ||
        r.statusTone === 'returned' ||
        r.statusKey.includes('PENDING'),
    ).length;
    const progressCount = allRecords.filter((r) => r.statusTone === 'inProgress').length;
    const doneCount = allRecords.filter(
      (r) => r.statusTone === 'completed' || r.statusTone === 'approved',
    ).length;

    const unreadNotificationsCount = db.notifications.filter(
      (n) => n.roleSlug === slug && !n.isRead,
    ).length;

    const alerts = [] as Array<{ hi: string; en: string }>;
    if (pendingCount > 0) {
      alerts.push({
        hi: `${pendingCount} प्राथमिकता मद आपकी समीक्षा या कार्रवाई की प्रतीक्षा में हैं।`,
        en: `${pendingCount} priority items require your review or action.`,
      });
    }
    if (slug === 'grs' && db.attendanceEntries.some((a) => a.verificationStatus === 'SUBMITTED')) {
      alerts.push({
        hi: 'मेट अनीता मरकाम की आज की मस्टर #44 उपस्थिति सत्यापन हेतु लंबित है।',
        en: 'Mate Anita Markam submitted today Muster #44 attendance for verification.',
      });
    }
    if (slug === 'mate' && db.attendanceEntries.some((a) => a.verificationStatus === 'RETURNED')) {
      alerts.push({
        hi: 'GRS द्वारा 1 उपस्थिति प्रविष्टि सुधार हेतु वापस भेजी गई है।',
        en: '1 attendance row returned by GRS for job card correction.',
      });
    }

    return jsonOk({
      roleMeta: meta,
      stats,
      monthlySeries: [
        { key: 'nov', label: { hi: 'नव', en: 'Nov' }, primaryValue: 14, secondaryValue: 11 },
        { key: 'dec', label: { hi: 'दिस', en: 'Dec' }, primaryValue: 18, secondaryValue: 15 },
        { key: 'jan', label: { hi: 'जन', en: 'Jan' }, primaryValue: 16, secondaryValue: 14 },
        { key: 'feb', label: { hi: 'फर', en: 'Feb' }, primaryValue: 22, secondaryValue: 19 },
        { key: 'mar', label: { hi: 'मार्च', en: 'Mar' }, primaryValue: 25, secondaryValue: 22 },
        { key: 'apr', label: { hi: 'अप्रै', en: 'Apr' }, primaryValue: allRecords.length + 12, secondaryValue: doneCount + 8 },
      ],
      statusBreakdown: [
        { id: 'pending', label: { hi: 'लंबित / सुधार', en: 'Pending / Action' }, value: Math.max(pendingCount, 1), color: '#0F3D6E' },
        { id: 'inProgress', label: { hi: 'प्रगति पर', en: 'In Progress' }, value: Math.max(progressCount, 1), color: '#E65100' },
        { id: 'completed', label: { hi: 'पूर्ण / स्वीकृत', en: 'Completed / Approved' }, value: Math.max(doneCount, 1), color: '#138808' },
      ],
      priorityItems: allRecords.slice(0, 4),
      recentActivity: db.activities.slice(0, 6),
      unreadNotificationsCount,
      alerts,
    });
  }),

  http.get(apiPattern('/portals/:roleSlug/modules/:moduleSlug'), async ({ params, request }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;

    const slug = getRouteParam(params, 'roleSlug', 0);
    const moduleSlug = getRouteParam(params, 'moduleSlug', 1);
    if (!isValidRoleSlug(slug)) {
      return jsonError(404, 'NOT_FOUND', 'errors.api.notFound');
    }

    const db = getCrossRoleMockDb();
    const records = getCombinedRecordsForRoleModule(slug, moduleSlug);

    return jsonOk({
      roleMeta: getPortalMetaBySlug(slug),
      moduleSlug,
      records,
      attendanceEntries:
        moduleSlug === 'attendance' || moduleSlug === 'corrections'
          ? db.attendanceEntries
          : undefined,
      routeStops: moduleSlug === 'routes' ? db.kotwarRouteStops : undefined,
      adminPermissions: slug === 'admin' && moduleSlug === 'roles' ? db.adminPermissions : undefined,
      adminModules: slug === 'admin' && moduleSlug === 'modules' ? db.adminModules : undefined,
      villageConfig: slug === 'admin' && moduleSlug === 'villages' ? db.villageConfig : undefined,
      auditLogs: slug === 'admin' && moduleSlug === 'audit-logs' ? db.auditLogs : undefined,
      totalCount: records.length,
    });
  }),

  http.get(apiPattern('/portals/:roleSlug/modules/:moduleSlug/:id'), async ({ params, request }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;

    const slug = getRouteParam(params, 'roleSlug', 0);
    const id = getRouteParam(params, 'id', 2);
    if (!isValidRoleSlug(slug)) {
      return jsonError(404, 'NOT_FOUND', 'errors.api.notFound');
    }

    const record = findRecordForRole(slug, id);
    if (!record) {
      return jsonError(404, 'NOT_FOUND', 'errors.api.notFound');
    }
    return jsonOk({ record });
  }),

  http.post(apiPattern('/portals/:roleSlug/modules/:moduleSlug/action'), async ({ params, request }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;

    const slug = getRouteParam(params, 'roleSlug', 0);
    const moduleSlug = getRouteParam(params, 'moduleSlug', 1);
    if (!isValidRoleSlug(slug)) {
      return jsonError(404, 'NOT_FOUND', 'errors.api.notFound');
    }
    const auth = guardPortalActor(request, slug);
    if (auth.errorResponse) return auth.errorResponse;

    const db = getCrossRoleMockDb();
    const meta = getPortalMetaBySlug(slug);
    const actorName = auth.user.fullName;
    const nowIso = new Date().toISOString();

    const body = (await request.json().catch(() => ({}))) as {
      actionType?: string;
      recordId?: string;
      titleHi?: string;
      titleEn?: string;
      wardNumber?: string;
      note?: string;
      assignee?: string;
      nextStatusKey?: string;
      nextStatusHi?: string;
      nextStatusEn?: string;
      nextTone?: string;
      targetRole?: UserRole;
      permissionKey?: Permission;
      enabled?: boolean;
      moduleId?: string;
      targetChannel?: 'citizen' | 'officials';
      attendanceId?: string;
      present?: boolean;
      flaggedMissing?: boolean;
      stopId?: string;
      moveDirection?: 'UP' | 'DOWN';
      villageDistrict?: string;
      villagePincode?: string;
    };

    // 1. Create new record (Notice draft, Proposal, Data entry, Work allocation, Business register, Ticket)
    if (body.actionType === 'CREATE_RECORD') {
      const titleHi = (body.titleHi ?? '').trim();
      const note = (body.note ?? '').trim();
      if (titleHi.length < 3) {
        return jsonError(422, 'VALIDATION_ERROR', 'errors.api.validation', {
          titleHi: ['validation.minLength'],
        });
      }

      const newRecord: PortalModuleRecord = {
        id: `${slug}-${moduleSlug}-${Date.now()}`,
        code: `${slug.slice(0, 2).toUpperCase()}-${Math.floor(100 + Math.random() * 899)}`,
        roleSlug: slug,
        moduleSlug,
        title: { hi: titleHi, en: (body.titleEn ?? titleHi).trim() },
        subtitle: {
          hi: `${actorName} द्वारा जोड़ा गया (${body.wardNumber ? `वार्ड ${body.wardNumber}` : 'ग्राम पंचायत'})`,
          en: `Created by ${actorName} (${body.wardNumber ? `Ward ${body.wardNumber}` : 'GP'})`,
        },
        statusKey: body.nextStatusKey ?? 'CREATED',
        statusLabel: { hi: body.nextStatusHi ?? 'नवीन प्रविष्टि', en: body.nextStatusEn ?? 'Created' },
        statusTone: VALID_TONES.has(body.nextTone as PortalBadgeTone)
          ? (body.nextTone as PortalBadgeTone)
          : 'info',
        wardNumber: body.wardNumber || meta.defaultScopeWard || 'ALL',
        category: { hi: moduleSlug, en: moduleSlug },
        assigneeOrOwner: body.assignee || actorName,
        updatedAt: nowIso,
        priority: 'MEDIUM',
        summary: { hi: note || titleHi, en: note || titleHi },
        details: { createdBy: actorName, module: moduleSlug },
        timeline: [
          {
            id: `tl-${Date.now()}`,
            actor: actorName,
            roleLabel: meta.title,
            note: { hi: note || titleHi, en: note || titleHi },
            timestamp: nowIso,
          },
        ],
      };

      db.recordsByRole[slug].unshift(newRecord);
      db.activities.unshift({
        id: `act-${Date.now()}`,
        roleSlug: slug,
        title: newRecord.title,
        description: newRecord.subtitle,
        actorName,
        timestamp: nowIso,
        tone: newRecord.statusTone,
      });

      // Cross-role cascades on creation
      if (slug === 'sachiv' && moduleSlug === 'notices' && body.nextStatusKey === 'PUBLISHED') {
        syncCitizenAndSarpanchOnAction({ type: 'PUBLISH_NOTICE', recordId: newRecord.id, actorName, note: titleHi });
        pushRoleNotification('kotwar', 'नई सूचना वितरण कार्य', 'New Notice Delivery Assigned', titleHi, titleHi, '/kotwar/deliveries');
      }
      if (slug === 'sahayak-sachiv' && moduleSlug === 'notices') {
        pushRoleNotification('sachiv', 'ड्राफ्ट सूचना प्राप्त', 'New Notice Draft Submitted', titleHi, titleHi, '/sachiv/notices');
      }
      if (slug === 'panch' && moduleSlug === 'proposals') {
        syncCitizenAndSarpanchOnAction({ type: 'FORWARD_PROPOSAL', recordId: newRecord.id, actorName, note: titleHi });
        pushRoleNotification('sachiv', 'वार्ड 07 प्रस्ताव प्राप्त', 'Ward 07 Proposal Received', titleHi, titleHi, '/sachiv/gram-sabha');
      }
      if (slug === 'grs' && moduleSlug === 'allocation') {
        db.recordsByRole.mate.unshift({ ...newRecord, roleSlug: 'mate', moduleSlug: 'assignments', id: `mt-${Date.now()}` });
        pushRoleNotification('mate', 'नया मनरेगा कार्य आवंटन', 'New MGNREGA Work Allocated', titleHi, titleHi, '/mate/assignments');
      }
      if (slug === 'business' && (moduleSlug === 'register' || moduleSlug === 'listings')) {
        const svcId = `srv-${Date.now()}`;
        const citizenDb = getMockDb();
        citizenDb.services.unshift({
          id: svcId,
          businessName: titleHi,
          ownerName: actorName,
          ownerUserId: 'usr-demo-business-001',
          category: 'OTHER',
          wardNumber: newRecord.wardNumber,
          area: { hi: `वार्ड ${newRecord.wardNumber}`, en: `Ward ${newRecord.wardNumber}` },
          businessHours: '08:00 AM - 08:00 PM',
          isAvailable: false,
          publicAddress: { hi: `मुख्य मार्ग, वार्ड ${newRecord.wardNumber}`, en: `Main Road, Ward ${newRecord.wardNumber}` },
          publicContact: '07632-000299',
          maskedPhone: '******3219',
          description: { hi: note || titleHi, en: note || titleHi },
          verificationStatus: 'PENDING_VERIFICATION',
        });
        db.recordsByRole.sachiv.unshift({
          ...newRecord,
          id: `sc-srv-${Date.now()}`,
          roleSlug: 'sachiv',
          moduleSlug: 'services',
          statusKey: 'PENDING_VERIFICATION',
          statusLabel: { hi: 'सत्यापन लंबित', en: 'Pending Verification' },
          statusTone: 'pending',
          details: { serviceId: svcId, hours: '08:00 AM - 08:00 PM', mobileMasked: '******3219' },
        });
        pushRoleNotification('sachiv', 'नया व्यवसाय सत्यापन हेतु', 'New Business Pending Verification', titleHi, titleHi, '/sachiv/services');
      }

      pushAudit(actorName, meta.role, 'CREATE_RECORD', newRecord.code, moduleSlug);
      persistCrossRoleMockDb();
      persistMockDb();
      persistSarpanchMockDb();
      return jsonOk({ record: newRecord, message: { hi: 'अद्यतन सफलतापूर्वक सहेजा गया।', en: 'Record saved successfully.' } });
    }

    // 2. MGNREGA Attendance & Corrections (Mate <-> GRS)
    if (body.actionType === 'UPDATE_ATTENDANCE' && body.attendanceId) {
      const row = db.attendanceEntries.find((a) => a.id === body.attendanceId);
      if (!row) return jsonError(404, 'NOT_FOUND', 'errors.api.notFound');
      if (typeof body.present === 'boolean') row.present = body.present;
      if (typeof body.flaggedMissing === 'boolean') row.flaggedMissing = body.flaggedMissing;
      if (body.nextStatusKey === 'SUBMITTED' || body.nextStatusKey === 'VERIFIED' || body.nextStatusKey === 'RETURNED') {
        row.verificationStatus = body.nextStatusKey;
      }
      if (body.note) {
        if (slug === 'grs') row.grsRemark = body.note;
        else row.mateNote = body.note;
      }
      if (slug === 'mate' && body.nextStatusKey === 'SUBMITTED') {
        pushRoleNotification('grs', 'मेट द्वारा उपस्थिति पुनः प्रेषित', 'Mate Submitted Attendance', `${row.workerName} (${row.jobCardNo})`, `${row.workerName} (${row.jobCardNo})`, '/grs/attendance');
      }
      if (slug === 'grs' && body.nextStatusKey === 'RETURNED') {
        pushRoleNotification('mate', 'उपस्थिति सुधार हेतु वापस', 'Attendance Returned for Correction', `${row.workerName}: ${body.note ?? ''}`, `${row.workerName}: ${body.note ?? ''}`, '/mate/corrections');
      }
      pushAudit(actorName, meta.role, 'UPDATE_ATTENDANCE', row.id, moduleSlug);
      return jsonOk({ attendanceEntries: db.attendanceEntries, message: { hi: 'उपस्थिति स्थिति अद्यतन हुई।', en: 'Attendance status updated.' } });
    }

    if (body.actionType === 'SUBMIT_ALL_ATTENDANCE') {
      db.attendanceEntries.forEach((row) => {
        if (row.verificationStatus === 'DRAFT' || row.verificationStatus === 'RETURNED') {
          row.verificationStatus = 'SUBMITTED';
        }
      });
      pushRoleNotification('grs', 'मस्टर #44 उपस्थिति जमा', 'Muster #44 Attendance Submitted', 'मेट अनीता मरकाम द्वारा उपस्थिति शीट सत्यापन हेतु भेजी गई।', 'Attendance sheet submitted by Mate for verification.', '/grs/attendance');
      return jsonOk({ attendanceEntries: db.attendanceEntries, message: { hi: 'पूरी उपस्थिति GRS को भेजी गई।', en: 'Full attendance submitted to GRS.' } });
    }

    // 3. Kotwar Route Stop Reorder / Status Update
    if (body.actionType === 'UPDATE_ROUTE_STOP' && body.stopId) {
      const idx = db.kotwarRouteStops.findIndex((s) => s.id === body.stopId);
      if (idx === -1) return jsonError(404, 'NOT_FOUND', 'errors.api.notFound');
      const stop = db.kotwarRouteStops[idx]!;
      if (body.nextStatusKey === 'PENDING' || body.nextStatusKey === 'IN_PROGRESS' || body.nextStatusKey === 'COMPLETED' || body.nextStatusKey === 'MISSED') {
        stop.status = body.nextStatusKey;
      }
      if (body.moveDirection === 'UP' && idx > 0) {
        const prev = db.kotwarRouteStops[idx - 1]!;
        db.kotwarRouteStops[idx - 1] = stop;
        db.kotwarRouteStops[idx] = prev;
        db.kotwarRouteStops.forEach((s, i) => { s.order = i + 1; });
      }
      if (body.moveDirection === 'DOWN' && idx < db.kotwarRouteStops.length - 1) {
        const next = db.kotwarRouteStops[idx + 1]!;
        db.kotwarRouteStops[idx + 1] = stop;
        db.kotwarRouteStops[idx] = next;
        db.kotwarRouteStops.forEach((s, i) => { s.order = i + 1; });
      }
      return jsonOk({ routeStops: db.kotwarRouteStops, message: { hi: 'मार्ग क्रम व स्थिति अद्यतन।', en: 'Route stop updated.' } });
    }

    // 4. Super Admin Permission / Module / Village Updates
    if (slug === 'admin' && body.actionType === 'TOGGLE_PERMISSION' && body.targetRole && body.permissionKey) {
      const row = db.adminPermissions.find((p) => p.role === body.targetRole);
      if (row) {
        row.permissions[body.permissionKey] = Boolean(body.enabled);
        pushAudit(actorName, USER_ROLES.TAVQEN_ADMIN, 'UPDATE_ROLE_PERMISSION', `${body.targetRole}:${body.permissionKey}=${Boolean(body.enabled)}`, 'roles');
      }
      return jsonOk({ adminPermissions: db.adminPermissions, message: { hi: 'भूमिका अनुमति मैट्रिक्स सुरक्षित।', en: 'Role permission updated.' } });
    }

    if (slug === 'admin' && body.actionType === 'TOGGLE_MODULE' && body.moduleId && body.targetChannel) {
      const mod = db.adminModules.find((m) => m.id === body.moduleId);
      if (mod) {
        if (body.targetChannel === 'citizen') mod.enabledForCitizen = !mod.enabledForCitizen;
        else mod.enabledForOfficials = !mod.enabledForOfficials;
        pushAudit(actorName, USER_ROLES.TAVQEN_ADMIN, 'TOGGLE_MODULE', mod.moduleKey, 'modules');
      }
      return jsonOk({ adminModules: db.adminModules, message: { hi: 'मॉड्यूल सेटिंग अद्यतन हुई।', en: 'Module toggle updated.' } });
    }

    if (slug === 'admin' && body.actionType === 'UPDATE_VILLAGE_CONFIG') {
      if (body.villageDistrict) db.villageConfig.districtName = { hi: body.villageDistrict, en: body.villageDistrict };
      if (body.villagePincode) db.villageConfig.pincode = body.villagePincode;
      pushAudit(actorName, USER_ROLES.TAVQEN_ADMIN, 'UPDATE_VILLAGE_SETTINGS', db.villageConfig.villageId, 'villages');
      return jsonOk({ villageConfig: db.villageConfig, message: { hi: 'ग्राम पंचायत सेटिंग्स सहेजी गईं।', en: 'Village configuration saved.' } });
    }

    // 5. Generic Record Transition + Cross-role syncing
    if (body.recordId) {
      const record = findRecordForRole(slug, body.recordId);
      if (!record) return jsonError(404, 'NOT_FOUND', 'errors.api.notFound');

      record.statusKey = body.nextStatusKey ?? 'UPDATED';
      record.statusLabel = {
        hi: body.nextStatusHi ?? 'अद्यतन',
        en: body.nextStatusEn ?? 'Updated',
      };
      record.statusTone = VALID_TONES.has(body.nextTone as PortalBadgeTone)
        ? (body.nextTone as PortalBadgeTone)
        : 'approved';
      if (body.assignee) record.assigneeOrOwner = body.assignee;
      record.updatedAt = nowIso;
      record.timeline.push({
        id: `tl-${Date.now()}`,
        actor: actorName,
        roleLabel: meta.title,
        note: { hi: body.note || record.statusLabel.hi, en: body.note || record.statusLabel.en },
        timestamp: nowIso,
      });

      if (slug === 'sachiv' && moduleSlug === 'complaints') {
        syncCitizenAndSarpanchOnAction({
          type: body.nextStatusKey === 'RESOLVED' ? 'RESOLVE_COMPLAINT' : 'ASSIGN_COMPLAINT',
          recordId: record.id,
          actorName,
          note: body.note || 'सचिव द्वारा शिकायत पर कार्रवाई अद्यतन।',
          targetAssignee: body.assignee,
        });
      }
      if (slug === 'sachiv' && moduleSlug === 'notices' && body.nextStatusKey === 'PUBLISHED') {
        syncCitizenAndSarpanchOnAction({ type: 'PUBLISH_NOTICE', recordId: record.id, actorName, note: record.title.hi });
        pushRoleNotification('kotwar', 'सूचना वितरण प्रारंभ करें', 'Deliver Newly Published Notice', record.title.hi, record.title.en, '/kotwar/deliveries');
      }
      if (slug === 'sachiv' && moduleSlug === 'services') {
        const svcId = record.details.serviceId ?? record.id;
        syncCitizenAndSarpanchOnAction({
          type: body.nextStatusKey === 'REJECTED' ? 'RETURN_BUSINESS' : 'APPROVE_BUSINESS',
          recordId: svcId,
          actorName,
          note: body.note || 'व्यवसाय सत्यापन अद्यतन।',
        });
        pushRoleNotification('business', 'व्यवसाय सत्यापन स्थिति बदली', 'Business Verification Updated', body.note || record.statusLabel.hi, body.note || record.statusLabel.en, '/business/verification');
      }
      if (slug === 'business' && (moduleSlug === 'availability' || moduleSlug === 'listings')) {
        syncCitizenAndSarpanchOnAction({
          type: 'TOGGLE_BUSINESS_AVAILABILITY',
          recordId: record.details.serviceId ?? record.id,
          actorName,
          note: body.note || 'उपलब्धता स्थिति बदली।',
        });
      }
      if (slug === 'up-sarpanch' || (slug === 'panch' && moduleSlug === 'projects')) {
        syncCitizenAndSarpanchOnAction({
          type: 'LOG_FIELD_OBSERVATION',
          recordId: record.id,
          actorName,
          note: body.note || 'स्थल निरीक्षण टिप्पणी दर्ज।',
        });
      }
      if (slug === 'sahayak-sachiv' && moduleSlug === 'revisions') {
        pushRoleNotification('sachiv', 'संशोधित प्रपत्र पुनः प्राप्त', 'Revised Form Resubmitted', record.title.hi, record.title.en, '/sachiv/citizens');
      }
      if (slug === 'kotwar' && moduleSlug === 'reports') {
        pushRoleNotification('sachiv', 'कोटवार दैनिक रिपोर्ट प्राप्त', 'Kotwar Daily Report Submitted', record.title.hi, record.title.en, '/sachiv/notices');
      }

      db.activities.unshift({
        id: `act-${Date.now()}`,
        roleSlug: slug,
        title: record.title,
        description: { hi: body.note || record.statusLabel.hi, en: body.note || record.statusLabel.en },
        actorName,
        timestamp: nowIso,
        tone: record.statusTone,
      });
      pushAudit(actorName, meta.role, body.nextStatusKey ?? 'UPDATE_RECORD', record.code, moduleSlug);
      persistCrossRoleMockDb();
      persistMockDb();
      persistSarpanchMockDb();
      return jsonOk({ record, message: { hi: 'कार्रवाई सफलतापूर्वक अद्यतन हुई।', en: 'Action updated successfully.' } });
    }

    return jsonError(400, 'BAD_REQUEST', 'errors.api.validation');
  }),

  http.get(apiPattern('/portals/:roleSlug/notifications'), async ({ params, request }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;

    const slug = getRouteParam(params, 'roleSlug', 0);
    if (!isValidRoleSlug(slug)) return jsonError(404, 'NOT_FOUND', 'errors.api.notFound');

    const db = getCrossRoleMockDb();
    const items = db.notifications.filter((n) => n.roleSlug === slug);
    return jsonOk({ items, unreadCount: items.filter((n) => !n.isRead).length });
  }),

  http.patch(apiPattern('/portals/:roleSlug/notifications/:id/read'), async ({ params, request }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;

    const slug = getRouteParam(params, 'roleSlug', 0);
    const id = getRouteParam(params, 'id', 1);
    const db = getCrossRoleMockDb();
    const target = db.notifications.find((n) => n.roleSlug === slug && n.id === id);
    if (!target) return jsonError(404, 'NOT_FOUND', 'errors.api.notFound');
    target.isRead = true;
    persistCrossRoleMockDb();
    return jsonOk({ item: target });
  }),

  http.patch(apiPattern('/portals/:roleSlug/notifications/read-all'), async ({ params, request }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;

    const slug = getRouteParam(params, 'roleSlug', 0);
    if (!isValidRoleSlug(slug)) return jsonError(404, 'NOT_FOUND', 'errors.api.notFound');
    const auth = guardPortalActor(request, slug);
    if (auth.errorResponse) return auth.errorResponse;
    const db = getCrossRoleMockDb();
    db.notifications.forEach((n) => {
      if (n.roleSlug === slug) n.isRead = true;
    });
    persistCrossRoleMockDb();
    return jsonOk({ updated: true });
  }),

  http.get(apiPattern('/portals/:roleSlug/profile'), async ({ params, request }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;
    const slug = getRouteParam(params, 'roleSlug', 0);
    if (!isValidRoleSlug(slug)) return jsonError(404, 'NOT_FOUND', 'errors.api.notFound');

    const meta = getPortalMetaBySlug(slug);
    const auth = resolveAuthenticatedActor(request);
    if (auth.errorStatus) {
      return jsonError(
        auth.errorStatus,
        auth.errorStatus === 401 ? 'UNAUTHORIZED' : 'FORBIDDEN',
        auth.errorKey!,
      );
    }

    const actor = auth.user;
    if (
      actor.role !== meta.role &&
      actor.role !== USER_ROLES.TAVQEN_ADMIN &&
      !(actor.role === USER_ROLES.SACHIV && meta.role === USER_ROLES.SAHAYAK_SACHIV)
    ) {
      return jsonError(403, 'FORBIDDEN', 'errors.api.forbidden');
    }

    const citizenDb = getMockDb();
    const fallbackProfile = getCrossRoleMockDb().profiles[slug];
    const villageId = actor.panchayatId || citizenDb.village.id;
    const storedPhoto = getStoredRepresentativePhoto(villageId, actor.role, actor.id);

    const profile: PortalProfileState = {
      userId: actor.id,
      loginId: actor.loginId,
      roleSlug: slug,
      fullName: actor.fullName,
      designation: actor.designation
        ? { hi: actor.designation, en: actor.designation }
        : meta.title,
      wardScope: actor.wardNumber ?? meta.defaultScopeWard,
      mobileMasked: actor.maskedMobile,
      email: actor.email ?? '',
      officialEmail: actor.officialEmail ?? actor.email ?? '',
      officeHours: actor.officeHours ?? fallbackProfile.officeHours,
      panchayatId: actor.panchayatId,
      villageName: actor.panchayatName
        ? { hi: actor.panchayatName, en: actor.panchayatName }
        : fallbackProfile.villageName,
      districtName: actor.district
        ? { hi: actor.district, en: actor.district }
        : fallbackProfile.districtName,
      employeeOrRefCode: actor.loginId || fallbackProfile.employeeOrRefCode,
      status: actor.status,
      createdAt: actor.createdAt,
      profileImageUrl: storedPhoto ?? actor.avatarUrl ?? null,
      lastUpdatedAt: actor.updatedAt,
    };

    return jsonOk({ profile });
  }),

  http.patch(apiPattern('/portals/:roleSlug/profile'), async ({ params, request }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;
    const slug = getRouteParam(params, 'roleSlug', 0);
    if (!isValidRoleSlug(slug)) return jsonError(404, 'NOT_FOUND', 'errors.api.notFound');

    const meta = getPortalMetaBySlug(slug);
    const auth = resolveAuthenticatedActor(request);
    if (auth.errorStatus) {
      return jsonError(
        auth.errorStatus,
        auth.errorStatus === 401 ? 'UNAUTHORIZED' : 'FORBIDDEN',
        auth.errorKey!,
      );
    }

    const actor = auth.user;
    if (
      actor.role !== meta.role &&
      actor.role !== USER_ROLES.TAVQEN_ADMIN &&
      !(actor.role === USER_ROLES.SACHIV && meta.role === USER_ROLES.SAHAYAK_SACHIV)
    ) {
      return jsonError(403, 'FORBIDDEN', 'errors.api.forbidden');
    }

    const body = (await request.json().catch(() => ({}))) as {
      fullName?: string;
      officialEmail?: string;
      officeHours?: string;
      id?: string;
      userId?: string;
      role?: string;
      panchayatId?: string;
      loginId?: string;
    };

    if (
      (body.id && body.id !== actor.id) ||
      (body.userId && body.userId !== actor.id) ||
      (body.role && body.role !== actor.role) ||
      (body.panchayatId && body.panchayatId !== actor.panchayatId) ||
      (body.loginId && body.loginId !== actor.loginId)
    ) {
      return jsonError(403, 'FORBIDDEN', 'errors.api.forbidden');
    }

    if (body.fullName !== undefined && body.fullName.trim().length < 2) {
      return jsonError(422, 'VALIDATION_ERROR', 'validation.minLength', {
        fullName: ['validation.minLength'],
      });
    }

    if (body.officialEmail !== undefined && body.officialEmail.trim() !== '') {
      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.officialEmail.trim());
      if (!emailOk) {
        return jsonError(422, 'VALIDATION_ERROR', 'validation.invalidEmail', {
          officialEmail: ['validation.invalidEmail'],
        });
      }
    }

    const db = getCrossRoleMockDb();
    const citizenDb = getMockDb();
    const identityDb = getIdentityMockDb();
    const nowIso = new Date().toISOString();

    const identityTarget = findIdentityUserById(actor.id);
    const nextFullName = body.fullName ? body.fullName.trim() : actor.fullName;
    const nextOfficeHours =
      body.officeHours !== undefined ? body.officeHours.trim() : actor.officeHours;
    const nextOfficialEmail =
      body.officialEmail !== undefined
        ? body.officialEmail.trim().toLowerCase() || null
        : actor.officialEmail;

    if (identityTarget) {
      identityTarget.fullName = nextFullName;
      if (nextOfficeHours !== undefined) identityTarget.officeHours = nextOfficeHours;
      if (nextOfficialEmail !== undefined) identityTarget.officialEmail = nextOfficialEmail;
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

    const hasEarlierActiveRep = identityDb.users.some(
      (u) =>
        u.id !== actor.id &&
        u.role === actor.role &&
        u.panchayatId === actor.panchayatId &&
        u.status === 'ACTIVE' &&
        u.createdAt < actor.createdAt,
    );

    if (!hasEarlierActiveRep) {
      const member = citizenDb.members.find((m) => m.role === meta.role);
      if (member) {
        member.fullName = nextFullName;
        if (nextOfficeHours) member.officeHours = nextOfficeHours;
      }
      if (meta.role === USER_ROLES.PANCH && actor.wardNumber) {
        const ward = citizenDb.wards.find((w) => w.wardNumber === actor.wardNumber);
        if (ward) ward.panchName = nextFullName;
      }
    }

    persistIdentityMockDb();

    const fallbackProfile = db.profiles[slug];
    const villageId = actor.panchayatId || citizenDb.village.id;
    const storedPhoto = getStoredRepresentativePhoto(villageId, actor.role, actor.id);

    const updatedProfile: PortalProfileState = {
      userId: actor.id,
      loginId: actor.loginId,
      roleSlug: slug,
      fullName: nextFullName,
      designation: actor.designation
        ? { hi: actor.designation, en: actor.designation }
        : meta.title,
      wardScope: actor.wardNumber ?? meta.defaultScopeWard,
      mobileMasked: actor.maskedMobile,
      email: (identityTarget?.email ?? actor.email) ?? '',
      officialEmail: nextOfficialEmail ?? (identityTarget?.email ?? actor.email) ?? '',
      officeHours: nextOfficeHours ?? fallbackProfile.officeHours,
      panchayatId: actor.panchayatId,
      villageName: actor.panchayatName
        ? { hi: actor.panchayatName, en: actor.panchayatName }
        : fallbackProfile.villageName,
      districtName: actor.district
        ? { hi: actor.district, en: actor.district }
        : fallbackProfile.districtName,
      employeeOrRefCode: actor.loginId || fallbackProfile.employeeOrRefCode,
      status: actor.status,
      createdAt: actor.createdAt,
      profileImageUrl: storedPhoto ?? actor.avatarUrl ?? null,
      lastUpdatedAt: nowIso,
    };

    return jsonOk({ profile: updatedProfile });
  }),

  http.post(apiPattern('/portals/:roleSlug/profile/photo'), async ({ params, request }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;
    const slug = getRouteParam(params, 'roleSlug', 0);
    if (!isValidRoleSlug(slug)) return jsonError(404, 'NOT_FOUND', 'errors.api.notFound');

    const meta = getPortalMetaBySlug(slug);
    const auth = resolveAuthenticatedActor(request);
    if (auth.errorStatus) {
      return jsonError(
        auth.errorStatus,
        auth.errorStatus === 401 ? 'UNAUTHORIZED' : 'FORBIDDEN',
        auth.errorKey!,
      );
    }

    const actor = auth.user;
    if (
      actor.role !== meta.role &&
      actor.role !== USER_ROLES.TAVQEN_ADMIN &&
      !(actor.role === USER_ROLES.SACHIV && meta.role === USER_ROLES.SAHAYAK_SACHIV)
    ) {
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

    const db = getCrossRoleMockDb();
    const citizenDb = getMockDb();
    const identityDb = getIdentityMockDb();
    const hasEarlierActiveRep = identityDb.users.some(
      (u) =>
        u.id !== actor.id &&
        u.role === meta.role &&
        u.panchayatId === actor.panchayatId &&
        u.status === 'ACTIVE' &&
        u.createdAt < actor.createdAt,
    );
    const syncRoleDirectory = !hasEarlierActiveRep;

    await saveStoredRepresentativePhoto({
      villageId: citizenDb.village.id,
      role: meta.role,
      userId: actor.id,
      syncRoleDirectory,
      profileImageUrl: validated.dataUrl,
      mimeType: validated.mimeType,
      fileSizeBytes: validated.fileSizeBytes,
      updatedBy: actor.id,
    });

    if (syncRoleDirectory) {
      const member = citizenDb.members.find((m) => m.role === meta.role);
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

    const fallbackProfile = db.profiles[slug];
    return jsonOk({
      profile: {
        ...fallbackProfile,
        userId: actor.id,
        loginId: actor.loginId,
        fullName: actor.fullName,
        email: actor.email ?? '',
        officialEmail: actor.officialEmail ?? actor.email ?? '',
        officeHours: actor.officeHours ?? fallbackProfile.officeHours,
        employeeOrRefCode: actor.loginId || fallbackProfile.employeeOrRefCode,
        profileImageUrl: validated.dataUrl,
        lastUpdatedAt: new Date().toISOString(),
      },
    });
  }),

  http.delete(apiPattern('/portals/:roleSlug/profile/photo'), async ({ params, request }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;
    const slug = getRouteParam(params, 'roleSlug', 0);
    if (!isValidRoleSlug(slug)) return jsonError(404, 'NOT_FOUND', 'errors.api.notFound');

    const meta = getPortalMetaBySlug(slug);
    const auth = resolveAuthenticatedActor(request);
    if (auth.errorStatus) {
      return jsonError(
        auth.errorStatus,
        auth.errorStatus === 401 ? 'UNAUTHORIZED' : 'FORBIDDEN',
        auth.errorKey!,
      );
    }

    const actor = auth.user;
    if (
      actor.role !== meta.role &&
      actor.role !== USER_ROLES.TAVQEN_ADMIN &&
      !(actor.role === USER_ROLES.SACHIV && meta.role === USER_ROLES.SAHAYAK_SACHIV)
    ) {
      return jsonError(403, 'FORBIDDEN', 'errors.api.forbidden');
    }

    const db = getCrossRoleMockDb();
    const citizenDb = getMockDb();
    const identityDb = getIdentityMockDb();
    const hasEarlierActiveRep = identityDb.users.some(
      (u) =>
        u.id !== actor.id &&
        u.role === meta.role &&
        u.panchayatId === actor.panchayatId &&
        u.status === 'ACTIVE' &&
        u.createdAt < actor.createdAt,
    );
    const syncRoleDirectory = !hasEarlierActiveRep;

    await deleteStoredRepresentativePhoto(
      citizenDb.village.id,
      meta.role,
      actor.id,
      syncRoleDirectory,
    );

    if (syncRoleDirectory) {
      const member = citizenDb.members.find((m) => m.role === meta.role);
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

    const fallbackProfile = db.profiles[slug];
    return jsonOk({
      profile: {
        ...fallbackProfile,
        userId: actor.id,
        loginId: actor.loginId,
        fullName: actor.fullName,
        email: actor.email ?? '',
        officialEmail: actor.officialEmail ?? actor.email ?? '',
        officeHours: actor.officeHours ?? fallbackProfile.officeHours,
        employeeOrRefCode: actor.loginId || fallbackProfile.employeeOrRefCode,
        profileImageUrl: null,
        lastUpdatedAt: new Date().toISOString(),
      },
    });
  }),

  http.get(apiPattern('/portals/:roleSlug/settings'), async ({ params, request }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;
    const slug = getRouteParam(params, 'roleSlug', 0);
    if (!isValidRoleSlug(slug)) return jsonError(404, 'NOT_FOUND', 'errors.api.notFound');
    return jsonOk({ settings: getCrossRoleMockDb().settings[slug] });
  }),

  http.patch(apiPattern('/portals/:roleSlug/settings'), async ({ params, request }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;
    const slug = getRouteParam(params, 'roleSlug', 0);
    if (!isValidRoleSlug(slug)) return jsonError(404, 'NOT_FOUND', 'errors.api.notFound');
    const body = (await request.json().catch(() => ({}))) as {
      defaultLocale?: 'hi' | 'en';
      compactDensity?: boolean;
      emailAlerts?: boolean;
      smsAlerts?: boolean;
    };
    const settings = getCrossRoleMockDb().settings[slug];
    if (body.defaultLocale) settings.defaultLocale = body.defaultLocale;
    if (typeof body.compactDensity === 'boolean') settings.compactDensity = body.compactDensity;
    if (typeof body.emailAlerts === 'boolean') settings.emailAlerts = body.emailAlerts;
    if (typeof body.smsAlerts === 'boolean') settings.smsAlerts = body.smsAlerts;
    return jsonOk({ settings });
  }),
];

void API_ENDPOINTS;
