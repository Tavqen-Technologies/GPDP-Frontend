import { http } from 'msw';
import { ROLES_CONFIG } from '@/config/roles.config';
import { ROLE_PERMISSIONS } from '@/config/permissions.config';
import { API_ENDPOINTS } from '@/services/api/endpoints';
import {
  USER_ROLES,
  type AccountStatus,
  type CreateUserRequest,
  type User,
  type UserRole,
} from '@/types';
import {
  canCreateRole,
  canManageUserAccount,
  canViewUserAccount,
  canViewUserDirectory,
  getCanonicalRolePermissions,
  getCreatableRoles,
} from '@/utils/authorization';
import { formatWardSegment, generateUserId } from '@/utils/generateUserId';
import { maskMobile } from '@/utils/mask-mobile';
import { getMockDb } from '../data/mock-db';
import {
  appendIdentityAudit,
  findIdentityUserById,
  getIdentityMockDb,
  persistIdentityMockDb,
  resolveAuthenticatedActor,
  revokeUserSessions,
  sanitizeUserForClient,
  setUserPasswordHash,
} from '../data/users';
import { applySimulationMode, resolveSimulationMode } from '../fixtures/simulation';
import { applyListQuery, apiPattern, getParamId, jsonError, jsonOk } from '../utils/mock-helpers';

const ALLOWED_STATUSES: ReadonlySet<AccountStatus> = new Set([
  'PENDING_ACTIVATION',
  'PENDING_VERIFICATION',
  'ACTIVE',
  'INACTIVE',
  'SUSPENDED',
  'REJECTED',
  'ARCHIVED',
]);

function guardActor(request: Request): { actor?: User; errorResponse?: Response } {
  const result = resolveAuthenticatedActor(request);
  if (result.errorStatus) {
    return {
      errorResponse: jsonError(
        result.errorStatus,
        result.errorStatus === 401 ? 'UNAUTHORIZED' : 'FORBIDDEN',
        result.errorKey ?? 'errors.api.unauthorized',
      ),
    };
  }
  return { actor: result.user };
}

export const usersHandlers = [
  /**
   * GET /api/users — Multi-tenant & role-scoped user directory.
   */
  http.get(apiPattern(API_ENDPOINTS.USERS.LIST), async ({ request }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;

    const { actor, errorResponse } = guardActor(request);
    if (errorResponse || !actor) return errorResponse!;

    if (!canViewUserDirectory(actor.role)) {
      return jsonError(403, 'FORBIDDEN', 'errors.api.forbidden');
    }

    const identityDb = getIdentityMockDb();
    const url = new URL(request.url);
    const requestedPanchayatId = url.searchParams.get('panchayatId')?.trim();

    // Non-platform admins cannot inspect another Panchayat's private users (Tenant Isolation)
    if (
      requestedPanchayatId &&
      actor.role !== USER_ROLES.TAVQEN_ADMIN &&
      requestedPanchayatId !== actor.panchayatId
    ) {
      appendIdentityAudit({
        actorId: actor.id,
        actorName: actor.fullName,
        actorLoginId: actor.loginId,
        actorRole: actor.role,
        panchayatId: actor.panchayatId,
        action: 'CROSS_TENANT_ACCESS_BLOCKED',
        module: 'USER_MANAGEMENT',
        details: `Blocked attempt by ${actor.loginId} to query users of ${requestedPanchayatId}`,
        result: 'DENIED',
      });
      return jsonError(403, 'FORBIDDEN', 'errors.api.forbidden');
    }

    // Scope visible users cleanly by hierarchy + tenant
    const visibleUsers = identityDb.users
      .filter((candidate) => {
        if (actor.role === USER_ROLES.TAVQEN_ADMIN) {
          if (requestedPanchayatId && candidate.panchayatId !== requestedPanchayatId) return false;
          // Admin sees official/admin hierarchy, not private citizen accounts unless explicitly filtered
          return candidate.role !== USER_ROLES.CITIZEN;
        }
        if (candidate.panchayatId !== actor.panchayatId) return false;
        if (actor.role === USER_ROLES.SARPANCH) {
          return (
            candidate.role === USER_ROLES.UP_SARPANCH ||
            candidate.role === USER_ROLES.SACHIV ||
            candidate.role === USER_ROLES.SAHAYAK_SACHIV ||
            candidate.role === USER_ROLES.PANCH ||
            candidate.role === USER_ROLES.KOTWAR ||
            candidate.role === USER_ROLES.GRS ||
            candidate.role === USER_ROLES.MATE
          );
        }
        if (actor.role === USER_ROLES.SACHIV) {
          return (
            candidate.role === USER_ROLES.SAHAYAK_SACHIV ||
            candidate.role === USER_ROLES.PANCH ||
            candidate.role === USER_ROLES.KOTWAR ||
            candidate.role === USER_ROLES.GRS ||
            candidate.role === USER_ROLES.BUSINESS_OWNER
          );
        }
        if (actor.role === USER_ROLES.GRS) {
          return candidate.role === USER_ROLES.MATE;
        }
        return false;
      })
      .map(sanitizeUserForClient);

    const summary = {
      total: visibleUsers.length,
      active: visibleUsers.filter((u) => u.status === 'ACTIVE').length,
      inactive: visibleUsers.filter((u) => u.status === 'INACTIVE' || u.status === 'SUSPENDED' || u.status === 'ARCHIVED').length,
      pendingActivation: visibleUsers.filter((u) => u.status === 'PENDING_ACTIVATION').length,
      pendingVerification: visibleUsers.filter((u) => u.status === 'PENDING_VERIFICATION').length,
    };

    const paginated = applyListQuery(visibleUsers, request.url, {
      getSearchText: (u) => `${u.fullName} ${u.loginId} ${u.mobile} ${u.email ?? ''} ${u.designation ?? ''}`,
      filterPredicate: (u, params) => {
        const roleFilter = params.get('role');
        if (roleFilter && u.role !== roleFilter) return false;
        const statusFilter = params.get('status');
        if (statusFilter && u.status !== statusFilter) return false;
        return true;
      },
      getSortValue: (u, sortBy) => {
        if (sortBy === 'fullName') return u.fullName;
        if (sortBy === 'role') return u.role;
        if (sortBy === 'status') return u.status;
        if (sortBy === 'loginId') return u.loginId;
        return u.createdAt;
      },
    });

    return jsonOk({
      ...paginated,
      summary,
      creatableRoles: getCreatableRoles(actor.role),
    });
  }),

  /**
   * POST /api/users — Strictly enforces Account Creation Authority + auto Login ID generation.
   */
  http.post(apiPattern(API_ENDPOINTS.USERS.CREATE), async ({ request }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;

    const { actor, errorResponse } = guardActor(request);
    if (errorResponse || !actor) return errorResponse!;

    const body = (await request.json().catch(() => ({}))) as Partial<CreateUserRequest>;
    const fullName = (body.fullName ?? '').trim();
    const mobile = (body.mobile ?? '').replace(/\D/g, '');
    const email = body.email?.trim() || null;
    const targetRole = body.role;

    if (!targetRole || !Object.values(USER_ROLES).includes(targetRole)) {
      return jsonError(422, 'VALIDATION_ERROR', 'errors.api.validation', {
        role: ['validation.required'],
      });
    }

    if (!canCreateRole(actor.role, targetRole)) {
      appendIdentityAudit({
        actorId: actor.id,
        actorName: actor.fullName,
        actorLoginId: actor.loginId,
        actorRole: actor.role,
        panchayatId: actor.panchayatId,
        action: 'UNAUTHORIZED_ROLE_CREATION_BLOCKED',
        module: 'USER_MANAGEMENT',
        details: `${actor.loginId} (${actor.role}) attempted unauthorized creation of ${targetRole}`,
        result: 'DENIED',
      });
      return jsonError(403, 'FORBIDDEN', 'users.unauthorizedCreateRoleError');
    }

    // Tenant validation: non-Admin creators can only create within their assigned Panchayat
    const identityDb = getIdentityMockDb();
    const targetPanchayatId =
      actor.role === USER_ROLES.TAVQEN_ADMIN && body.panchayatId
        ? body.panchayatId
        : actor.panchayatId;

    if (actor.role !== USER_ROLES.TAVQEN_ADMIN && body.panchayatId && body.panchayatId !== actor.panchayatId) {
      return jsonError(403, 'FORBIDDEN', 'errors.api.forbidden');
    }

    const panchayat = identityDb.panchayats.find((p) => p.id === targetPanchayatId);
    if (!panchayat) {
      return jsonError(404, 'NOT_FOUND', 'errors.api.notFound');
    }

    if (fullName.length < 2 || !/^[6-9]\d{9}$/.test(mobile)) {
      return jsonError(422, 'VALIDATION_ERROR', 'errors.api.validation', {
        ...(fullName.length < 2 ? { fullName: ['validation.minLength'] } : {}),
        ...(!/^[6-9]\d{9}$/.test(mobile) ? { mobile: ['validation.invalidMobile'] } : {}),
      });
    }

    if (targetRole === USER_ROLES.PANCH && !body.wardNumber?.trim() && (!body.wardIds || body.wardIds.length === 0)) {
      return jsonError(422, 'VALIDATION_ERROR', 'users.panchWardRequiredError', {
        wardNumber: ['validation.required'],
      });
    }

    if (body.initialPassword) {
      if (body.initialPassword.trim().length < 8) {
        return jsonError(422, 'VALIDATION_ERROR', 'validation.minLength', {
          initialPassword: ['validation.minLength'],
        });
      }
      if (body.confirmPassword !== undefined && body.confirmPassword !== body.initialPassword) {
        return jsonError(422, 'VALIDATION_ERROR', 'auth.passwordMismatchError', {
          confirmPassword: ['auth.passwordMismatchError'],
        });
      }
    }

    if (
      identityDb.users.some(
        (u) =>
          u.id !== body.replaceUserId &&
          u.mobile === mobile &&
          u.status !== 'ARCHIVED' &&
          u.status !== 'REJECTED',
      )
    ) {
      return jsonError(409, 'CONFLICT', 'users.duplicateMobileError');
    }

    if (
      email &&
      identityDb.users.some(
        (u) =>
          u.id !== body.replaceUserId &&
          u.email?.toLowerCase() === email.toLowerCase() &&
          u.status !== 'ARCHIVED' &&
          u.status !== 'REJECTED',
      )
    ) {
      return jsonError(409, 'CONFLICT', 'users.duplicateEmailError');
    }

    const primaryWardRaw = body.wardNumber?.trim() || body.wardIds?.[0];
    const wardSegment = formatWardSegment(primaryWardRaw);
    const wardIds =
      body.wardIds && body.wardIds.length > 0
        ? body.wardIds
        : wardSegment
          ? [`ward-${wardSegment}`]
          : targetRole === USER_ROLES.PANCH
            ? ['ward-01']
            : ['ALL'];
    const wardScope =
      body.wardScope ?? (targetRole === USER_ROLES.PANCH ? 'LISTED' : 'ALL');

    const loginId = generateUserId({
      panchayatCode: panchayat.code,
      villageName: panchayat.shortName,
      role: targetRole,
      panchayatId: panchayat.id,
      wardNumber: wardSegment ?? undefined,
      existingLoginIds: identityDb.users.map((u) => u.loginId),
    });

    const now = new Date().toISOString();
    const newId = `usr-${targetRole.toLowerCase()}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const hasInitialPassword = Boolean(body.initialPassword && body.initialPassword.trim().length >= 8);
    const initialStatus =
      body.status ?? (hasInitialPassword ? 'ACTIVE' : 'PENDING_ACTIVATION');
    const activationToken =
      initialStatus === 'PENDING_ACTIVATION'
        ? `ACT-${loginId}-${Math.floor(1000 + Math.random() * 9000)}`
        : undefined;

    // Account replacement / transfer support (Section 22): archive old account cleanly
    if (body.replaceUserId) {
      const previousUser = findIdentityUserById(body.replaceUserId);
      if (previousUser && canManageUserAccount(actor, previousUser)) {
        previousUser.status = 'ARCHIVED';
        previousUser.replacedByUserId = newId;
        previousUser.updatedAt = now;
        revokeUserSessions(previousUser.id);
      }
    }

    const newUser: User = {
      id: newId,
      loginId,
      userId: loginId,
      fullName,
      email,
      mobile,
      phone: mobile,
      maskedMobile: maskMobile(mobile),
      role: targetRole,
      villageId: panchayat.id,
      panchayatId: panchayat.id,
      panchayatCode: panchayat.code,
      panchayatName: panchayat.shortName,
      district: panchayat.district.en,
      state: panchayat.state.en,
      villageName: body.village?.trim() || panchayat.shortName,
      wardNumber: wardSegment ?? (wardScope === 'ALL' ? 'ALL' : undefined),
      wardIds,
      wardScope,
      designation:
        body.designation?.trim() ||
        `${ROLES_CONFIG[targetRole].displayName.en} — ${panchayat.shortName}`,
      preferredLocale: 'hi',
      isProfileComplete: true,
      status: initialStatus,
      createdBy: actor.id,
      createdByName: actor.fullName,
      permissions: getCanonicalRolePermissions(targetRole),
      isVerified: initialStatus === 'ACTIVE',
      mustChangePassword: initialStatus === 'PENDING_ACTIVATION',
      activationToken,
      replacesUserId: body.replaceUserId,
      lastLogin: null,
      createdAt: now,
      updatedAt: now,
    };

    identityDb.users.unshift(newUser);
    if (hasInitialPassword && body.initialPassword) {
      setUserPasswordHash(newId, body.initialPassword.trim());
    }
    persistIdentityMockDb();
    appendIdentityAudit({
      actorId: actor.id,
      actorName: actor.fullName,
      actorLoginId: actor.loginId,
      actorRole: actor.role,
      panchayatId: panchayat.id,
      targetUserId: newId,
      targetLoginId: loginId,
      action: body.replaceUserId ? 'REPLACE_USER_ACCOUNT' : 'CREATE_USER_ACCOUNT',
      module: 'USER_MANAGEMENT',
      details: `${actor.loginId} created ${loginId} (${targetRole}) for ${panchayat.shortName}`,
      result: 'SUCCESS',
    });

    return jsonOk(
      {
        user: sanitizeUserForClient(newUser),
        activationToken,
      },
      201,
    );
  }),

  /**
   * GET /api/users/:id
   */
  http.get(apiPattern('/users/:id'), async ({ params, request }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;

    const { actor, errorResponse } = guardActor(request);
    if (errorResponse || !actor) return errorResponse!;

    const targetId = getParamId(params, 'id', 0);
    const target = findIdentityUserById(targetId);
    if (!target) {
      return jsonError(404, 'NOT_FOUND', 'errors.api.notFound');
    }

    if (target.id !== actor.id && !canViewUserAccount(actor, target)) {
      return jsonError(403, 'FORBIDDEN', 'errors.api.forbidden');
    }

    const identityDb = getIdentityMockDb();
    const activityLogs = identityDb.auditLogs.filter(
      (log) => log.targetUserId === target.id || log.actorId === target.id,
    );

    return jsonOk({
      user: sanitizeUserForClient(target),
      activityLogs: activityLogs.slice(0, 20),
    });
  }),

  /**
   * PATCH /api/users/:id — Authorized updates only (blocks role escalation & cross-tenant tampering).
   */
  http.patch(apiPattern('/users/:id'), async ({ params, request }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;

    const { actor, errorResponse } = guardActor(request);
    if (errorResponse || !actor) return errorResponse!;

    const targetId = getParamId(params, 'id', 0);
    const target = findIdentityUserById(targetId);
    if (!target) {
      return jsonError(404, 'NOT_FOUND', 'errors.api.notFound');
    }

    if (!canManageUserAccount(actor, target)) {
      return jsonError(403, 'FORBIDDEN', 'errors.api.forbidden');
    }

    const body = (await request.json().catch(() => ({}))) as {
      fullName?: string;
      mobile?: string;
      email?: string | null;
      wardNumber?: string;
      designation?: string;
      role?: UserRole;
      panchayatId?: string;
    };

    if (body.role && body.role !== target.role) {
      return jsonError(403, 'FORBIDDEN', 'errors.api.forbidden');
    }
    if (body.panchayatId && body.panchayatId !== target.panchayatId) {
      return jsonError(403, 'FORBIDDEN', 'errors.api.forbidden');
    }

    if (body.fullName && body.fullName.trim().length >= 2) {
      target.fullName = body.fullName.trim();
    }
    if (body.mobile && /^[6-9]\d{9}$/.test(body.mobile.replace(/\D/g, ''))) {
      const cleanMobile = body.mobile.replace(/\D/g, '');
      target.mobile = cleanMobile;
      target.maskedMobile = maskMobile(cleanMobile);
    }
    if (body.email !== undefined) {
      target.email = body.email ? body.email.trim() : null;
    }
    if (body.wardNumber !== undefined) {
      const cleanWard = body.wardNumber.trim();
      target.wardNumber = cleanWard;
      const seg = formatWardSegment(cleanWard);
      if (seg) {
        target.wardIds = [`ward-${seg}`];
        if (target.role === USER_ROLES.PANCH) {
          target.wardScope = 'LISTED';
        }
      }
    }
    if (body.designation !== undefined) {
      target.designation = body.designation.trim();
    }
    target.updatedAt = new Date().toISOString();
    persistIdentityMockDb();

    appendIdentityAudit({
      actorId: actor.id,
      actorName: actor.fullName,
      actorLoginId: actor.loginId,
      actorRole: actor.role,
      panchayatId: actor.panchayatId,
      targetUserId: target.id,
      targetLoginId: target.loginId,
      action: 'UPDATE_USER_PROFILE',
      module: 'USER_MANAGEMENT',
      details: `${actor.loginId} updated details for ${target.loginId}`,
      result: 'SUCCESS',
    });

    return jsonOk({ user: sanitizeUserForClient(target) });
  }),

  /**
   * PATCH /api/users/:id/status — Activate, Deactivate, Suspend, or Archive managed account.
   * Revokes active sessions immediately when deactivated/suspended/archived.
   */
  http.patch(apiPattern('/users/:id/status'), async ({ params, request }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;

    const { actor, errorResponse } = guardActor(request);
    if (errorResponse || !actor) return errorResponse!;

    const targetId = getParamId(params, 'id', 0);
    const target = findIdentityUserById(targetId);
    if (!target) {
      return jsonError(404, 'NOT_FOUND', 'errors.api.notFound');
    }

    if (!canManageUserAccount(actor, target) || target.id === actor.id) {
      return jsonError(403, 'FORBIDDEN', 'errors.api.forbidden');
    }

    const body = (await request.json().catch(() => ({}))) as {
      status?: AccountStatus;
      reason?: string;
    };

    if (!body.status || !ALLOWED_STATUSES.has(body.status)) {
      return jsonError(422, 'VALIDATION_ERROR', 'errors.api.validation');
    }

    const previousStatus = target.status;
    target.status = body.status;
    target.updatedAt = new Date().toISOString();

    if (body.status !== 'ACTIVE') {
      revokeUserSessions(target.id);
    }
    persistIdentityMockDb();

    appendIdentityAudit({
      actorId: actor.id,
      actorName: actor.fullName,
      actorLoginId: actor.loginId,
      actorRole: actor.role,
      panchayatId: target.panchayatId,
      targetUserId: target.id,
      targetLoginId: target.loginId,
      action: `USER_STATUS_${body.status}`,
      module: 'USER_MANAGEMENT',
      details: `${target.loginId} changed from ${previousStatus} to ${body.status}${body.reason ? `: ${body.reason}` : ''}`,
      result: 'SUCCESS',
    });

    return jsonOk({ user: sanitizeUserForClient(target) });
  }),

  /**
   * POST /api/users/:id/resend-invitation
   */
  http.post(
    apiPattern('/users/:id/resend-invitation'),
    async ({ params, request }) => {
      const simulated = await applySimulationMode(resolveSimulationMode(request.url));
      if (simulated) return simulated;

      const { actor, errorResponse } = guardActor(request);
      if (errorResponse || !actor) return errorResponse!;

      const targetId = getParamId(params, 'id', 0);
      const target = findIdentityUserById(targetId);
      if (!target) {
        return jsonError(404, 'NOT_FOUND', 'errors.api.notFound');
      }

      if (!canManageUserAccount(actor, target)) {
        return jsonError(403, 'FORBIDDEN', 'errors.api.forbidden');
      }

      target.activationToken = `ACT-${target.loginId}-${Math.floor(1000 + Math.random() * 9000)}`;
      target.updatedAt = new Date().toISOString();

      appendIdentityAudit({
        actorId: actor.id,
        actorName: actor.fullName,
        actorLoginId: actor.loginId,
        actorRole: actor.role,
        panchayatId: target.panchayatId,
        targetUserId: target.id,
        targetLoginId: target.loginId,
        action: 'RESEND_ACTIVATION_INVITATION',
        module: 'USER_MANAGEMENT',
        details: `Resent simulated activation link to ${target.loginId}`,
        result: 'SUCCESS',
      });

      return jsonOk({
        sent: true,
        activationToken: target.activationToken,
        user: sanitizeUserForClient(target),
      });
    },
  ),

  /**
   * POST /api/users/:id/reset-password — Official initiates password reset for managed account
   */
  http.post(apiPattern('/users/:id/reset-password'), async ({ params, request }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;

    const { actor, errorResponse } = guardActor(request);
    if (errorResponse || !actor) return errorResponse!;

    const targetId = getParamId(params, 'id', 0);
    const target = findIdentityUserById(targetId);
    if (!target) {
      return jsonError(404, 'NOT_FOUND', 'errors.api.notFound');
    }

    if (!canManageUserAccount(actor, target)) {
      return jsonError(403, 'FORBIDDEN', 'errors.api.forbidden');
    }

    target.mustChangePassword = true;
    target.updatedAt = new Date().toISOString();
    revokeUserSessions(target.id);
    persistIdentityMockDb();

    appendIdentityAudit({
      actorId: actor.id,
      actorName: actor.fullName,
      actorLoginId: actor.loginId,
      actorRole: actor.role,
      panchayatId: target.panchayatId,
      targetUserId: target.id,
      targetLoginId: target.loginId,
      action: 'INITIATE_PASSWORD_RESET',
      module: 'USER_MANAGEMENT',
      details: `Initiated password reset for ${target.loginId}`,
      result: 'SUCCESS',
    });

    return jsonOk({ initiated: true, user: sanitizeUserForClient(target) });
  }),

  /**
   * GET /api/panchayats (public lookup for citizen registration + admin management)
   */
  http.get(apiPattern(API_ENDPOINTS.PANCHAYATS.LIST), async ({ request }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;

    const identityDb = getIdentityMockDb();
    return jsonOk({ items: identityDb.panchayats });
  }),

  /**
   * POST /api/panchayats — TAVQEN Admin onboard new Panchayat (+ optional initial Sarpanch)
   */
  http.post(apiPattern(API_ENDPOINTS.PANCHAYATS.CREATE), async ({ request }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;

    const { actor, errorResponse } = guardActor(request);
    if (errorResponse || !actor) return errorResponse!;

    if (actor.role !== USER_ROLES.TAVQEN_ADMIN) {
      return jsonError(403, 'FORBIDDEN', 'errors.api.forbidden');
    }

    const body = (await request.json().catch(() => ({}))) as {
      shortName?: string;
      nameHi?: string;
      nameEn?: string;
      blockEn?: string;
      districtEn?: string;
      stateEn?: string;
      totalWards?: number;
      sarpanchName?: string;
      sarpanchMobile?: string;
    };

    const shortName = (body.shortName ?? '').trim();
    if (shortName.length < 2) {
      return jsonError(422, 'VALIDATION_ERROR', 'errors.api.validation');
    }

    const identityDb = getIdentityMockDb();
    const nextCodeNum = String(identityDb.panchayats.length + 1).padStart(3, '0');
    const newId = `GP-${nextCodeNum}`;
    const panchayatCode = `${shortName.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 3).padEnd(3, 'X')}${nextCodeNum}`;
    const slug = shortName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const now = new Date().toISOString();

    const newPanchayat = {
      id: newId,
      code: panchayatCode,
      slug,
      shortName,
      name: {
        hi: body.nameHi?.trim() || `ग्राम पंचायत ${shortName}`,
        en: body.nameEn?.trim() || `${shortName} Gram Panchayat`,
      },
      block: { hi: body.blockEn?.trim() || shortName, en: body.blockEn?.trim() || shortName },
      district: { hi: body.districtEn?.trim() || 'बालाघाट', en: body.districtEn?.trim() || 'Balaghat' },
      state: { hi: body.stateEn?.trim() || 'मध्य प्रदेश', en: body.stateEn?.trim() || 'Madhya Pradesh' },
      totalWards: body.totalWards ?? 12,
      status: 'ACTIVE' as const,
      createdAt: now,
    };

    identityDb.panchayats.push(newPanchayat);

    let initialSarpanch: User | null = null;
    if (body.sarpanchName && body.sarpanchMobile && /^[6-9]\d{9}$/.test(body.sarpanchMobile.replace(/\D/g, ''))) {
      const loginId = generateUserId({
        panchayatCode,
        villageName: shortName,
        role: USER_ROLES.SARPANCH,
        panchayatId: newId,
        existingLoginIds: identityDb.users.map((u) => u.loginId),
      });
      const cleanMobile = body.sarpanchMobile.replace(/\D/g, '');
      initialSarpanch = {
        id: `usr-sarpanch-${Date.now()}`,
        loginId,
        userId: loginId,
        fullName: body.sarpanchName.trim(),
        email: null,
        mobile: cleanMobile,
        phone: cleanMobile,
        maskedMobile: maskMobile(cleanMobile),
        role: USER_ROLES.SARPANCH,
        villageId: newId,
        panchayatId: newId,
        panchayatCode,
        panchayatName: shortName,
        villageName: shortName,
        wardNumber: 'ALL',
        wardIds: ['ALL'],
        wardScope: 'ALL',
        designation: `Sarpanch — ${shortName}`,
        preferredLocale: 'hi',
        isProfileComplete: true,
        status: 'PENDING_ACTIVATION',
        createdBy: actor.id,
        createdByName: actor.fullName,
        permissions: getCanonicalRolePermissions(USER_ROLES.SARPANCH),
        isVerified: false,
        mustChangePassword: true,
        activationToken: `ACT-${loginId}-1001`,
        createdAt: now,
        updatedAt: now,
      };
      identityDb.users.unshift(initialSarpanch);
    }
    persistIdentityMockDb();

    appendIdentityAudit({
      actorId: actor.id,
      actorName: actor.fullName,
      actorLoginId: actor.loginId,
      actorRole: actor.role,
      panchayatId: newId,
      targetUserId: initialSarpanch?.id,
      targetLoginId: initialSarpanch?.loginId,
      action: 'ONBOARD_PANCHAYAT',
      module: 'PANCHAYAT_MANAGEMENT',
      details: `Onboarded ${shortName} (${newId})${initialSarpanch ? ` + provisioned ${initialSarpanch.loginId}` : ''}`,
      result: 'SUCCESS',
    });

    return jsonOk(
      {
        panchayat: newPanchayat,
        initialSarpanch: initialSarpanch ? sanitizeUserForClient(initialSarpanch) : null,
      },
      201,
    );
  }),

  /**
   * GET /api/roles & /api/permissions
   */
  http.get(apiPattern(API_ENDPOINTS.ROLES.LIST), async ({ request }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;

    const roles = Object.values(USER_ROLES).map((role) => ({
      role,
      displayName: ROLES_CONFIG[role].displayName,
      dashboardRoute: ROLES_CONFIG[role].defaultDashboard,
      creatableRoles: getCreatableRoles(role),
      permissions: ROLE_PERMISSIONS[role],
    }));
    return jsonOk({ items: roles });
  }),

  http.get(apiPattern(API_ENDPOINTS.PERMISSIONS.LIST), async ({ request }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;

    return jsonOk({ matrix: ROLE_PERMISSIONS });
  }),

  /**
   * GET /api/audit-logs — Isolated by Panchayat unless TAVQEN Admin
   */
  http.get(apiPattern(API_ENDPOINTS.AUDIT_LOGS.LIST), async ({ request }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;

    const { actor, errorResponse } = guardActor(request);
    if (errorResponse || !actor) return errorResponse!;

    if (!canViewUserDirectory(actor.role)) {
      return jsonError(403, 'FORBIDDEN', 'errors.api.forbidden');
    }

    const identityDb = getIdentityMockDb();
    const scopedLogs =
      actor.role === USER_ROLES.TAVQEN_ADMIN
        ? identityDb.auditLogs
        : identityDb.auditLogs.filter((log) => log.panchayatId === actor.panchayatId);

    const url = new URL(request.url);
    const targetUserId = url.searchParams.get('userId')?.trim();
    const filtered = targetUserId
      ? scopedLogs.filter((l) => l.targetUserId === targetUserId || l.actorId === targetUserId)
      : scopedLogs;

    return jsonOk({ items: filtered.slice(0, 100) });
  }),

  /**
   * GET /api/business/verifications, POST /api/business/:id/approve & /reject (Sachiv / Sarpanch tenant-scoped)
   */
  http.get(apiPattern(API_ENDPOINTS.BUSINESS.VERIFICATIONS), async ({ request }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;

    const { actor, errorResponse } = guardActor(request);
    if (errorResponse || !actor) return errorResponse!;

    if (actor.role !== USER_ROLES.SACHIV && actor.role !== USER_ROLES.SARPANCH) {
      return jsonError(403, 'FORBIDDEN', 'errors.api.forbidden');
    }

    const identityDb = getIdentityMockDb();
    const scoped = identityDb.businessVerifications.filter(
      (b) => b.panchayatId === actor.panchayatId,
    );
    return jsonOk({ items: scoped });
  }),

  http.post(apiPattern('/business/:id/approve'), async ({ params, request }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;

    const { actor, errorResponse } = guardActor(request);
    if (errorResponse || !actor) return errorResponse!;

    if (actor.role !== USER_ROLES.SACHIV) {
      return jsonError(403, 'FORBIDDEN', 'errors.api.forbidden');
    }

    const itemId = getParamId(params, 'id', 0);
    const identityDb = getIdentityMockDb();
    const item = identityDb.businessVerifications.find((b) => b.id === itemId);
    if (!item) {
      return jsonError(404, 'NOT_FOUND', 'errors.api.notFound');
    }
    if (item.panchayatId !== actor.panchayatId) {
      return jsonError(403, 'FORBIDDEN', 'errors.api.forbidden');
    }

    const now = new Date().toISOString();
    item.status = 'APPROVED';
    item.reviewedAt = now;
    item.reviewedBy = actor.fullName;

    const bizUser = findIdentityUserById(item.userId);
    if (bizUser) {
      bizUser.status = 'ACTIVE';
      bizUser.isVerified = true;
      bizUser.updatedAt = now;
    }
    persistIdentityMockDb();

    // Cross-sync to public citizen Local Services directory
    const citizenDb = getMockDb();
    if (!citizenDb.services.some((s) => s.id === `srv-${item.id}`)) {
      citizenDb.services.unshift({
        id: `srv-${item.id}`,
        ownerUserId: item.userId,
        businessName: item.businessName,
        ownerName: item.ownerName,
        category: item.category as never,
        wardNumber: item.wardNumber,
        area: { hi: `वार्ड ${item.wardNumber}`, en: `Ward ${item.wardNumber}` },
        businessHours: '09:00 AM - 07:00 PM',
        isAvailable: true,
        publicAddress: { hi: item.address, en: item.address },
        publicContact: '07632-000299',
        maskedPhone: item.mobileMasked,
        description: {
          hi: `${item.businessName} — ग्राम पंचायत सचिव द्वारा सत्यापित स्थानीय सेवा।`,
          en: `${item.businessName} — Verified local business directory listing.`,
        },
        verificationStatus: 'VERIFIED',
      });
    }

    appendIdentityAudit({
      actorId: actor.id,
      actorName: actor.fullName,
      actorLoginId: actor.loginId,
      actorRole: actor.role,
      panchayatId: actor.panchayatId,
      targetUserId: item.userId,
      targetLoginId: item.loginId,
      action: 'APPROVE_BUSINESS',
      module: 'BUSINESS_VERIFICATION',
      details: `${actor.loginId} approved ${item.businessName} (${item.loginId})`,
      result: 'SUCCESS',
    });

    return jsonOk({ verification: item });
  }),

  http.post(apiPattern('/business/:id/reject'), async ({ params, request }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;

    const { actor, errorResponse } = guardActor(request);
    if (errorResponse || !actor) return errorResponse!;

    if (actor.role !== USER_ROLES.SACHIV) {
      return jsonError(403, 'FORBIDDEN', 'errors.api.forbidden');
    }

    const body = (await request.json().catch(() => ({}))) as { reason?: string };
    const reason = (body.reason ?? '').trim();
    if (reason.length < 3) {
      return jsonError(422, 'VALIDATION_ERROR', 'errors.api.validation', {
        reason: ['validation.minLength'],
      });
    }

    const itemId = getParamId(params, 'id', 0);
    const identityDb = getIdentityMockDb();
    const item = identityDb.businessVerifications.find((b) => b.id === itemId);
    if (!item) {
      return jsonError(404, 'NOT_FOUND', 'errors.api.notFound');
    }
    if (item.panchayatId !== actor.panchayatId) {
      return jsonError(403, 'FORBIDDEN', 'errors.api.forbidden');
    }

    const now = new Date().toISOString();
    item.status = 'REJECTED';
    item.rejectionReason = reason;
    item.reviewedAt = now;
    item.reviewedBy = actor.fullName;

    const bizUser = findIdentityUserById(item.userId);
    if (bizUser) {
      bizUser.status = 'REJECTED';
      bizUser.updatedAt = now;
      revokeUserSessions(bizUser.id);
    }
    persistIdentityMockDb();

    appendIdentityAudit({
      actorId: actor.id,
      actorName: actor.fullName,
      actorLoginId: actor.loginId,
      actorRole: actor.role,
      panchayatId: actor.panchayatId,
      targetUserId: item.userId,
      targetLoginId: item.loginId,
      action: 'REJECT_BUSINESS',
      module: 'BUSINESS_VERIFICATION',
      details: `${actor.loginId} rejected ${item.businessName} (${item.loginId}): ${reason}`,
      result: 'SUCCESS',
    });

    return jsonOk({ verification: item });
  }),
];
