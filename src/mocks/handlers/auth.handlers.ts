import { http } from 'msw';
import { API_ENDPOINTS } from '@/services/api/endpoints';
import { USER_ROLES, type LoginResponse, type User } from '@/types';
import { ROLE_DASHBOARD_MAP, getCanonicalRolePermissions } from '@/utils/authorization';
import { generateUserId } from '@/utils/generateUserId';
import { maskMobile } from '@/utils/mask-mobile';
import {
  DEMO_EXPIRED_OTP,
  DEMO_PHONE_PRESETS,
  DEMO_VALID_OTP,
  getMockDb,
  MOCK_INVITATIONS,
  MOCK_ROLE_ACCOUNTS,
  resolveRequestUser,
} from '../data/mock-db';
import {
  appendIdentityAudit,
  createUserSession,
  findIdentityUserById,
  getIdentityMockDb,
  persistIdentityMockDb,
  resolveAuthenticatedActor,
  revokeSessionById,
  revokeUserSessions,
  sanitizeUserForClient,
  setUserPasswordHash,
  verifyUserPassword,
} from '../data/users';
import { applySimulationMode, resolveSimulationMode } from '../fixtures/simulation';
import { apiPattern, jsonError, jsonOk } from '../utils/mock-helpers';

const MAX_FAILED_LOGIN_ATTEMPTS = 5;
const LOCKOUT_MS = 2 * 60 * 1000;

function matchesIdentifier(user: User, identifier: string): boolean {
  const norm = identifier.trim().toLowerCase();
  if (!norm) return false;
  if (user.loginId.toLowerCase() === norm) return true;
  if (user.userId && user.userId.toLowerCase() === norm) return true;
  if (user.email && user.email.toLowerCase() === norm) return true;
  const digits = norm.replace(/\D/g, '');
  if (digits.length === 10 && user.mobile === digits) return true;
  return false;
}

function findUserByIdentifier(identifier: string): User | undefined {
  const identityDb = getIdentityMockDb();
  return identityDb.users.find((u) => matchesIdentifier(u, identifier));
}

async function handleCredentialLogin(request: Request, staffOnly = false): Promise<Response> {
  const simulated = await applySimulationMode(resolveSimulationMode(request.url));
  if (simulated) return simulated;

  const body = (await request.json().catch(() => ({}))) as {
    identifier?: string;
    password?: string;
    otp?: string;
    loginMode?: 'OFFICIAL' | 'CITIZEN' | 'BUSINESS' | 'ADMIN';
    rememberMe?: boolean;
  };

  const identifier = (body.identifier ?? '').trim();
  const password = body.password ?? '';
  const otp = (body.otp ?? '').trim();
  const loginMode = body.loginMode ?? 'OFFICIAL';

  if (!identifier) {
    return jsonError(400, 'BAD_REQUEST', 'errors.api.validation', {
      identifier: ['validation.required'],
    });
  }

  const identityDb = getIdentityMockDb();
  const attemptKey = identifier.toLowerCase();
  const failedState = identityDb.failedLoginAttempts[attemptKey];
  if (failedState && failedState.lockedUntil > Date.now()) {
    return jsonError(429, 'RATE_LIMITED', 'auth.tooManyAttemptsError');
  }

  const user = findUserByIdentifier(identifier);
  if (!user) {
    return jsonError(401, 'UNAUTHORIZED', 'auth.invalidCredentialsError');
  }

  if ((loginMode === 'OFFICIAL' || staffOnly) && user.role === USER_ROLES.CITIZEN) {
    return jsonError(403, 'FORBIDDEN', 'auth.officialPortalOnlyError');
  }

  if (user.status === 'PENDING_ACTIVATION') {
    return jsonError(403, 'FORBIDDEN', 'auth.accountPendingActivationError');
  }
  if (user.status === 'PENDING_VERIFICATION') {
    return jsonError(403, 'FORBIDDEN', 'auth.accountPendingVerificationError');
  }
  if (user.status === 'REJECTED') {
    return jsonError(403, 'FORBIDDEN', 'auth.accountRejectedError');
  }
  if (user.status !== 'ACTIVE') {
    return jsonError(403, 'FORBIDDEN', 'auth.accountInactiveError');
  }

  if (otp) {
    if (otp !== DEMO_VALID_OTP) {
      return jsonError(401, 'UNAUTHORIZED', 'auth.invalidOtpError');
    }
  } else if (!password || !verifyUserPassword(user.id, password)) {
    const nextCount = (failedState?.count ?? 0) + 1;
    identityDb.failedLoginAttempts[attemptKey] = {
      count: nextCount,
      lockedUntil: nextCount >= MAX_FAILED_LOGIN_ATTEMPTS ? Date.now() + LOCKOUT_MS : 0,
    };
    appendIdentityAudit({
      actorId: user.id,
      actorName: user.fullName,
      actorLoginId: user.loginId,
      actorRole: user.role,
      panchayatId: user.panchayatId,
      targetUserId: user.id,
      targetLoginId: user.loginId,
      action: 'LOGIN_FAILED',
      module: 'AUTH',
      details: `Invalid password attempt (${nextCount}) for ${user.loginId}`,
      result: 'FAILED',
    });
    return jsonError(401, 'UNAUTHORIZED', 'auth.invalidCredentialsError');
  }

  delete identityDb.failedLoginAttempts[attemptKey];

  const now = new Date().toISOString();
  user.lastLoginAt = now;
  user.lastLogin = now;
  user.updatedAt = now;

  const session = createUserSession(user, Boolean(body.rememberMe));
  const citizenDb = getMockDb();
  citizenDb.users[user.id] = { ...user };
  citizenDb.activeUserId = user.id;
  persistIdentityMockDb();

  appendIdentityAudit({
    actorId: user.id,
    actorName: user.fullName,
    actorLoginId: user.loginId,
    actorRole: user.role,
    panchayatId: user.panchayatId,
    targetUserId: user.id,
    targetLoginId: user.loginId,
    action: 'LOGIN_SUCCESS',
    module: 'AUTH',
    details: `${user.loginId} (${user.role}) authenticated to Panchayat ${user.panchayatId}`,
    result: 'SUCCESS',
  });

  const response: LoginResponse = {
    user: sanitizeUserForClient(user),
    redirectTo: ROLE_DASHBOARD_MAP[user.role],
    sessionId: session.sessionId,
    expiresAt: session.expiresAt,
    mustChangePassword: user.mustChangePassword,
  };

  return jsonOk(response);
}

export const authHandlers = [
  http.post(apiPattern(API_ENDPOINTS.AUTH.LOGIN), ({ request }) => handleCredentialLogin(request, false)),
  http.post(apiPattern(API_ENDPOINTS.AUTH.STAFF_LOGIN), ({ request }) => handleCredentialLogin(request, true)),

  /**
   * Citizen Password Login (mock interface compatible with future backend extension).
   */
  http.post(apiPattern(API_ENDPOINTS.AUTH.CITIZEN_PASSWORD_LOGIN), async ({ request }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;

    const body = (await request.json().catch(() => ({}))) as {
      identifier?: string;
      password?: string;
      rememberMe?: boolean;
    };

    const identifier = (body.identifier ?? '').trim();
    const password = body.password ?? '';
    if (!identifier || !password) {
      return jsonError(400, 'BAD_REQUEST', 'errors.api.validation');
    }

    const user = findUserByIdentifier(identifier);
    if (!user || !verifyUserPassword(user.id, password)) {
      return jsonError(401, 'UNAUTHORIZED', 'auth.invalidCredentialsError');
    }
    if (user.status !== 'ACTIVE') {
      return jsonError(403, 'FORBIDDEN', 'auth.accountInactiveError');
    }

    const now = new Date().toISOString();
    user.lastLoginAt = now;
    user.lastLogin = now;
    user.updatedAt = now;

    const session = createUserSession(user, Boolean(body.rememberMe));
    const citizenDb = getMockDb();
    citizenDb.users[user.id] = { ...user };
    citizenDb.activeUserId = user.id;
    persistIdentityMockDb();

    return jsonOk({
      user: sanitizeUserForClient(user),
      redirectTo: ROLE_DASHBOARD_MAP[user.role],
      sessionId: session.sessionId,
      expiresAt: session.expiresAt,
      mustChangePassword: user.mustChangePassword,
    });
  }),

  /**
   * Citizen & Business Owner Self Registration.
   * Explicitly forbids registering official or platform roles.
   */
  http.post(apiPattern(API_ENDPOINTS.AUTH.REGISTER), async ({ request }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;

    const body = (await request.json().catch(() => ({}))) as {
      registrationType?: string;
      role?: string;
      fullName?: string;
      mobile?: string;
      email?: string;
      otp?: string;
      emailOtp?: string;
      state?: string;
      district?: string;
      block?: string;
      panchayatId?: string;
      village?: string;
      wardNumber?: string;
      address?: string;
      consentAccepted?: boolean;
      preferredLocale?: 'hi' | 'en';
      businessName?: string;
      businessCategory?: string;
      password?: string;
      confirmPassword?: string;
    };

    // Never allow client self-registration into official roles
    if (
      body.role &&
      body.role !== USER_ROLES.CITIZEN &&
      body.role !== USER_ROLES.BUSINESS_OWNER
    ) {
      return jsonError(403, 'FORBIDDEN', 'errors.api.forbidden');
    }

    const mobile = (body.mobile ?? '').replace(/\D/g, '');
    const email = (body.email ?? '').trim().toLowerCase() || null;
    const fullName = (body.fullName ?? '').trim();
    const otp = (body.otp ?? '').trim();
    const emailOtp = (body.emailOtp ?? '').trim();
    const regType = body.registrationType === 'BUSINESS_OWNER' ? 'BUSINESS_OWNER' : 'CITIZEN';

    if (fullName.length < 2 || !/^[6-9]\d{9}$/.test(mobile) || !body.consentAccepted) {
      return jsonError(422, 'VALIDATION_ERROR', 'errors.api.validation', {
        ...(fullName.length < 2 ? { fullName: ['validation.minLength'] } : {}),
        ...(!/^[6-9]\d{9}$/.test(mobile) ? { mobile: ['validation.invalidMobile'] } : {}),
      });
    }

    if (otp !== DEMO_VALID_OTP) {
      return jsonError(422, 'VALIDATION_ERROR', 'auth.invalidOtpError', {
        otp: ['auth.invalidOtpError'],
      });
    }

    if (email && emailOtp && emailOtp !== DEMO_VALID_OTP) {
      return jsonError(422, 'VALIDATION_ERROR', 'auth.invalidOtpError', {
        emailOtp: ['auth.invalidOtpError'],
      });
    }

    const identityDb = getIdentityMockDb();
    if (identityDb.users.some((u) => u.mobile === mobile && u.status !== 'ARCHIVED')) {
      return jsonError(409, 'CONFLICT', 'auth.duplicateMobileError');
    }
    if (email && identityDb.users.some((u) => u.email?.toLowerCase() === email && u.status !== 'ARCHIVED')) {
      return jsonError(409, 'CONFLICT', 'auth.duplicateEmailError');
    }

    const panchayat =
      identityDb.panchayats.find((p) => p.id === body.panchayatId) ?? identityDb.panchayats[0]!;
    const role = regType === 'BUSINESS_OWNER' ? USER_ROLES.BUSINESS_OWNER : USER_ROLES.CITIZEN;
    const loginId = generateUserId({
      panchayatCode: panchayat.code,
      villageName: panchayat.shortName,
      role,
      panchayatId: panchayat.id,
      wardNumber: body.wardNumber,
      existingLoginIds: identityDb.users.map((u) => u.loginId),
    });

    const now = new Date().toISOString();
    const newId = `usr-${role.toLowerCase()}-${Date.now()}`;
    const isBusiness = role === USER_ROLES.BUSINESS_OWNER;
    const cleanWard = (body.wardNumber ?? '01').trim();

    const newUser: User = {
      id: newId,
      loginId,
      userId: loginId,
      fullName: isBusiness && body.businessName ? body.businessName.trim() : fullName,
      email,
      mobile,
      phone: mobile,
      maskedMobile: maskMobile(mobile),
      role,
      villageId: panchayat.id,
      panchayatId: panchayat.id,
      panchayatCode: panchayat.code,
      panchayatName: panchayat.shortName,
      district: body.district?.trim() || panchayat.district.en,
      state: body.state?.trim() || panchayat.state.en,
      villageName: body.village?.trim() || panchayat.shortName,
      wardNumber: cleanWard,
      wardIds: cleanWard ? [`ward-${cleanWard.padStart(2, '0')}`] : [],
      wardScope: 'LISTED',
      designation: isBusiness ? 'Registered Local Business' : undefined,
      address: body.address?.trim() || `${body.village ?? panchayat.shortName}, ${panchayat.district.en}`,
      preferredLocale: body.preferredLocale ?? 'hi',
      isProfileComplete: true,
      status: isBusiness ? 'PENDING_VERIFICATION' : 'ACTIVE',
      createdBy: null,
      createdByName: 'Self Registration',
      permissions: getCanonicalRolePermissions(role),
      isVerified: !isBusiness,
      mustChangePassword: false,
      lastLogin: now,
      lastLoginAt: now,
      createdAt: now,
      updatedAt: now,
    };

    identityDb.users.push(newUser);
    if (body.password && body.password.trim().length >= 6) {
      setUserPasswordHash(newId, body.password.trim());
    }

    if (isBusiness) {
      identityDb.businessVerifications.unshift({
        id: `biz-ver-${Date.now()}`,
        userId: newId,
        loginId,
        businessName: body.businessName?.trim() || fullName,
        ownerName: fullName,
        category: body.businessCategory?.trim() || 'REPAIR',
        wardNumber: newUser.wardNumber ?? '01',
        mobileMasked: newUser.maskedMobile,
        panchayatId: panchayat.id,
        villageName: panchayat.shortName,
        address: newUser.address ?? '',
        status: 'PENDING_VERIFICATION',
        submittedAt: now,
      });
    } else {
      const citizenDb = getMockDb();
      citizenDb.users[newId] = { ...newUser };
      citizenDb.savedNoticeIdsByUser[newId] = [];
      citizenDb.activeUserId = newId;
    }

    const session = !isBusiness ? createUserSession(newUser) : null;
    persistIdentityMockDb();

    appendIdentityAudit({
      actorId: newId,
      actorName: newUser.fullName,
      actorLoginId: loginId,
      actorRole: role,
      panchayatId: panchayat.id,
      targetUserId: newId,
      targetLoginId: loginId,
      action: isBusiness ? 'BUSINESS_SELF_REGISTER' : 'CITIZEN_SELF_REGISTER',
      module: 'AUTH',
      details: `${loginId} registered in ${panchayat.shortName} (${panchayat.id})`,
      result: 'SUCCESS',
    });
    return jsonOk(
      {
        user: sanitizeUserForClient(newUser),
        redirectTo: isBusiness ? ROUTES_FALLBACK.BUSINESS_PENDING : ROUTES_FALLBACK.CITIZEN_HOME,
        sessionId: session?.sessionId ?? '',
        expiresAt: session?.expiresAt ?? '',
        requiresVerification: isBusiness,
      },
      201,
    );
  }),

  /**
   * Account Activation: verifies OTP + sets personal password -> PENDING_ACTIVATION => ACTIVE.
   */
  http.post(apiPattern(API_ENDPOINTS.AUTH.ACTIVATE), async ({ request }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;

    const body = (await request.json().catch(() => ({}))) as {
      loginId?: string;
      activationToken?: string;
      otp?: string;
      newPassword?: string;
    };

    const loginId = (body.loginId ?? '').trim().toUpperCase();
    const otp = (body.otp ?? '').trim();
    const newPassword = (body.newPassword ?? '').trim();

    if (!loginId || newPassword.length < 8) {
      return jsonError(422, 'VALIDATION_ERROR', 'errors.api.validation');
    }
    if (otp !== DEMO_VALID_OTP) {
      return jsonError(422, 'VALIDATION_ERROR', 'auth.invalidOtpError', {
        otp: ['auth.invalidOtpError'],
      });
    }

    const identityDb = getIdentityMockDb();
    const user = identityDb.users.find((u) => u.loginId.toUpperCase() === loginId);
    if (!user) {
      return jsonError(404, 'NOT_FOUND', 'errors.api.notFound');
    }
    if (user.status !== 'PENDING_ACTIVATION') {
      return jsonError(409, 'CONFLICT', 'auth.alreadyActivatedError');
    }

    user.status = 'ACTIVE';
    user.isVerified = true;
    user.mustChangePassword = false;
    user.activationToken = undefined;
    user.updatedAt = new Date().toISOString();
    setUserPasswordHash(user.id, newPassword);

    const session = createUserSession(user);
    const citizenDb = getMockDb();
    citizenDb.users[user.id] = { ...user };
    citizenDb.activeUserId = user.id;

    appendIdentityAudit({
      actorId: user.id,
      actorName: user.fullName,
      actorLoginId: user.loginId,
      actorRole: user.role,
      panchayatId: user.panchayatId,
      targetUserId: user.id,
      targetLoginId: user.loginId,
      action: 'ACTIVATE_ACCOUNT',
      module: 'AUTH',
      details: `Account ${user.loginId} verified & activated by user`,
      result: 'SUCCESS',
    });

    return jsonOk({
      user: sanitizeUserForClient(user),
      redirectTo: ROLE_DASHBOARD_MAP[user.role],
      sessionId: session.sessionId,
      expiresAt: session.expiresAt,
    });
  }),

  /**
   * Forgot & Reset Password Endpoints
   */
  http.post(apiPattern(API_ENDPOINTS.AUTH.FORGOT_PASSWORD), async ({ request }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;

    const body = (await request.json().catch(() => ({}))) as { identifier?: string };
    const identifier = (body.identifier ?? '').trim();
    if (!identifier) {
      return jsonError(400, 'BAD_REQUEST', 'errors.api.validation');
    }

    const user = findUserByIdentifier(identifier);
    if (!user) {
      // Return generic non-enumerating success response in production style, with demo hint
      return jsonOk({ sent: true, maskedMobile: '******0000', expiresInSeconds: 180 });
    }

    const identityDb = getIdentityMockDb();
    identityDb.pendingOtps[user.loginId] = {
      code: DEMO_VALID_OTP,
      expiresAt: Date.now() + 180_000,
      purpose: 'RESET',
    };

    return jsonOk({
      sent: true,
      maskedMobile: user.maskedMobile,
      loginId: user.loginId,
      expiresInSeconds: 180,
    });
  }),

  http.post(apiPattern(API_ENDPOINTS.AUTH.RESET_PASSWORD), async ({ request }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;

    const body = (await request.json().catch(() => ({}))) as {
      identifier?: string;
      otp?: string;
      newPassword?: string;
    };

    const identifier = (body.identifier ?? '').trim();
    const otp = (body.otp ?? '').trim();
    const newPassword = (body.newPassword ?? '').trim();

    if (!identifier || newPassword.length < 8) {
      return jsonError(422, 'VALIDATION_ERROR', 'errors.api.validation');
    }
    if (otp !== DEMO_VALID_OTP) {
      return jsonError(422, 'VALIDATION_ERROR', 'auth.invalidOtpError', {
        otp: ['auth.invalidOtpError'],
      });
    }

    const user = findUserByIdentifier(identifier);
    if (!user) {
      return jsonError(404, 'NOT_FOUND', 'errors.api.notFound');
    }

    setUserPasswordHash(user.id, newPassword);
    user.mustChangePassword = false;
    user.updatedAt = new Date().toISOString();
    revokeUserSessions(user.id);

    appendIdentityAudit({
      actorId: user.id,
      actorName: user.fullName,
      actorLoginId: user.loginId,
      actorRole: user.role,
      panchayatId: user.panchayatId,
      targetUserId: user.id,
      targetLoginId: user.loginId,
      action: 'PASSWORD_RESET',
      module: 'AUTH',
      details: `Password reset completed and prior sessions revoked for ${user.loginId}`,
      result: 'SUCCESS',
    });

    return jsonOk({ reset: true, loginId: user.loginId });
  }),

  http.post(apiPattern(API_ENDPOINTS.AUTH.CHANGE_PASSWORD), async ({ request }) => {
    const auth = resolveAuthenticatedActor(request);
    if (auth.errorStatus) {
      return jsonError(auth.errorStatus, auth.errorStatus === 401 ? 'UNAUTHORIZED' : 'FORBIDDEN', auth.errorKey!);
    }

    const body = (await request.json().catch(() => ({}))) as {
      currentPassword?: string;
      newPassword?: string;
    };
    const identityDb = getIdentityMockDb();
    const hasExistingPwd = Boolean(identityDb.passwordsByUserId[auth.user.id]);

    if (hasExistingPwd && (!body.currentPassword || !verifyUserPassword(auth.user.id, body.currentPassword))) {
      return jsonError(400, 'BAD_REQUEST', 'auth.invalidCredentialsError');
    }
    if (!body.newPassword || body.newPassword.trim().length < 8) {
      return jsonError(422, 'VALIDATION_ERROR', 'errors.api.validation');
    }

    setUserPasswordHash(auth.user.id, body.newPassword.trim());
    const target = findIdentityUserById(auth.user.id);
    if (target) {
      target.mustChangePassword = false;
      target.updatedAt = new Date().toISOString();
    }
    persistIdentityMockDb();

    return jsonOk({ changed: true });
  }),

  http.post(apiPattern(API_ENDPOINTS.AUTH.CHANGE_EMAIL), async ({ request }) => {
    const auth = resolveAuthenticatedActor(request);
    if (auth.errorStatus) {
      return jsonError(
        auth.errorStatus,
        auth.errorStatus === 401 ? 'UNAUTHORIZED' : 'FORBIDDEN',
        auth.errorKey!,
      );
    }

    const body = (await request.json().catch(() => ({}))) as {
      newEmail?: string;
      currentPassword?: string;
    };

    const newEmail = (body.newEmail ?? '').trim().toLowerCase();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(newEmail)) {
      return jsonError(422, 'VALIDATION_ERROR', 'validation.invalidEmail', {
        newEmail: ['validation.invalidEmail'],
      });
    }

    const identityDb = getIdentityMockDb();
    const hasExistingPwd = Boolean(identityDb.passwordsByUserId[auth.user.id]);
    if (
      hasExistingPwd &&
      (!body.currentPassword || !verifyUserPassword(auth.user.id, body.currentPassword))
    ) {
      return jsonError(401, 'UNAUTHORIZED', 'auth.invalidCredentialsError', {
        currentPassword: ['auth.invalidCredentialsError'],
      });
    }

    const duplicate = identityDb.users.some(
      (u) =>
        u.id !== auth.user.id &&
        u.email?.toLowerCase() === newEmail &&
        u.status !== 'ARCHIVED' &&
        u.status !== 'REJECTED',
    );
    if (duplicate) {
      return jsonError(409, 'CONFLICT', 'users.duplicateEmailError', {
        newEmail: ['users.duplicateEmailError'],
      });
    }

    const target = findIdentityUserById(auth.user.id);
    if (!target) {
      return jsonError(404, 'NOT_FOUND', 'errors.api.notFound');
    }

    const previousEmail = target.email ?? null;
    const now = new Date().toISOString();
    target.email = newEmail;
    target.updatedAt = now;

    const citizenDb = getMockDb();
    const existingCitizen = citizenDb.users[target.id];
    if (existingCitizen) {
      citizenDb.users[target.id] = {
        ...existingCitizen,
        email: newEmail,
        updatedAt: now,
      };
    }

    persistIdentityMockDb();

    appendIdentityAudit({
      actorId: target.id,
      actorName: target.fullName,
      actorLoginId: target.loginId,
      actorRole: target.role,
      panchayatId: target.panchayatId,
      targetUserId: target.id,
      targetLoginId: target.loginId,
      action: 'LOGIN_EMAIL_CHANGED',
      module: 'AUTH',
      details: `Login email updated from ${previousEmail ?? 'none'} to ${newEmail}`,
      result: 'SUCCESS',
    });

    return jsonOk({
      changed: true,
      email: newEmail,
      user: sanitizeUserForClient(target),
    });
  }),

  // ----- Existing OTP / Invitation / Admin / Session endpoints (preserved & enhanced) -----
  http.post(apiPattern(API_ENDPOINTS.AUTH.SEND_OTP), async ({ request }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;

    const body = (await request.json().catch(() => ({}))) as {
      mobile?: string;
      flow?: 'CITIZEN' | 'BUSINESS';
    };
    const mobile = (body.mobile ?? '').replace(/\D/g, '');
    if (!/^[6-9]\d{9}$/.test(mobile)) {
      return jsonError(422, 'VALIDATION_ERROR', 'errors.api.validation', {
        mobile: ['validation.invalidMobile'],
      });
    }

    const db = getMockDb();
    db.otpRequests[mobile] = {
      mobile,
      flow: body.flow === 'BUSINESS' ? 'BUSINESS' : 'CITIZEN',
      requestedAt: Date.now(),
    };

    return jsonOk({
      sent: true,
      maskedMobile: maskMobile(mobile),
      expiresInSeconds: 120,
      isDemoMode: true,
    });
  }),

  http.post(apiPattern(API_ENDPOINTS.AUTH.VERIFY_OTP), async ({ request }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;

    const body = (await request.json().catch(() => ({}))) as {
      mobile?: string;
      otp?: string;
      flow?: 'CITIZEN' | 'BUSINESS';
    };
    const mobile = (body.mobile ?? '').replace(/\D/g, '');
    const otp = (body.otp ?? '').trim();
    const flow = body.flow === 'BUSINESS' ? 'BUSINESS' : 'CITIZEN';

    if (!/^[6-9]\d{9}$/.test(mobile)) {
      return jsonError(422, 'VALIDATION_ERROR', 'errors.api.validation', {
        mobile: ['validation.invalidMobile'],
      });
    }

    if (otp === DEMO_EXPIRED_OTP) {
      return jsonError(400, 'BAD_REQUEST', 'auth.otpExpiredError', {
        otp: ['auth.otpExpiredError'],
      });
    }

    if (otp !== DEMO_VALID_OTP) {
      return jsonError(422, 'VALIDATION_ERROR', 'errors.api.validation', {
        otp: ['auth.invalidOtpError'],
      });
    }

    const db = getMockDb();
    const identityDb = getIdentityMockDb();

    // Check if an existing user in identity store matches mobile
    const matchedIdentityUser = identityDb.users.find((u) => u.mobile === mobile);
    if (matchedIdentityUser && matchedIdentityUser.status !== 'ACTIVE') {
      if (matchedIdentityUser.status === 'PENDING_VERIFICATION') {
        return jsonError(403, 'FORBIDDEN', 'auth.accountPendingVerificationError');
      }
      return jsonError(403, 'FORBIDDEN', 'auth.accountInactiveError');
    }

    if (flow === 'BUSINESS') {
      if (matchedIdentityUser && matchedIdentityUser.role === USER_ROLES.BUSINESS_OWNER) {
        db.users[matchedIdentityUser.id] = { ...matchedIdentityUser };
        db.activeUserId = matchedIdentityUser.id;
        return jsonOk({ user: sanitizeUserForClient(matchedIdentityUser), isNewUser: false });
      }
      const isNewBusiness = mobile === DEMO_PHONE_PRESETS.NEW_BUSINESS;
      if (isNewBusiness) {
        const newBizId = `usr-biz-${mobile.slice(-4)}`;
        const existingBizNew = db.users[newBizId];
        const newUser = existingBizNew ?? {
          id: newBizId,
          fullName: 'नया व्यवसाय',
          role: USER_ROLES.BUSINESS_OWNER,
          villageId: db.village.id,
          panchayatId: 'GP-001',
          wardNumber: '01',
          preferredLocale: 'hi' as const,
          isProfileComplete: false,
          maskedMobile: maskMobile(mobile),
        };
        db.users[newBizId] = newUser;
        db.activeUserId = newBizId;
        return jsonOk({ user: newUser, isNewUser: !newUser.isProfileComplete });
      }

      const existingBiz = MOCK_ROLE_ACCOUNTS[USER_ROLES.BUSINESS_OWNER];
      db.users[existingBiz.id] = {
        ...existingBiz,
        panchayatId: 'GP-001',
        maskedMobile: maskMobile(mobile),
      };
      db.activeUserId = existingBiz.id;
      return jsonOk({ user: db.users[existingBiz.id], isNewUser: false });
    }

    if (matchedIdentityUser && matchedIdentityUser.role === USER_ROLES.CITIZEN) {
      const session = createUserSession(matchedIdentityUser);
      db.users[matchedIdentityUser.id] = { ...matchedIdentityUser };
      db.activeUserId = matchedIdentityUser.id;
      persistIdentityMockDb();
      return jsonOk({
        user: sanitizeUserForClient(matchedIdentityUser),
        isNewUser: false,
        sessionId: session.sessionId,
        expiresAt: session.expiresAt,
        redirectTo: ROLE_DASHBOARD_MAP[USER_ROLES.CITIZEN],
      });
    }

    // Citizen flow
    const isNewCitizen = mobile === DEMO_PHONE_PRESETS.NEW_CITIZEN;
    if (isNewCitizen) {
      const newCitizenId = `usr-cit-${mobile.slice(-4)}`;
      const existing = db.users[newCitizenId];
      const newUser = existing ?? {
        id: newCitizenId,
        fullName: '',
        role: USER_ROLES.CITIZEN,
        villageId: db.village.id,
        panchayatId: 'GP-001',
        preferredLocale: 'hi' as const,
        isProfileComplete: false,
        maskedMobile: maskMobile(mobile),
      };
      db.users[newCitizenId] = newUser;
      db.savedNoticeIdsByUser[newCitizenId] = db.savedNoticeIdsByUser[newCitizenId] ?? [];
      db.activeUserId = newCitizenId;
      return jsonOk({
        user: newUser,
        isNewUser: !newUser.isProfileComplete,
        redirectTo: ROLE_DASHBOARD_MAP[USER_ROLES.CITIZEN],
      });
    }

    const identityCitizen = findIdentityUserById('usr-demo-citizen-001');
    if (identityCitizen) {
      const session = createUserSession(identityCitizen);
      db.users[identityCitizen.id] = { ...identityCitizen };
      db.activeUserId = identityCitizen.id;
      persistIdentityMockDb();
      return jsonOk({
        user: sanitizeUserForClient(identityCitizen),
        isNewUser: false,
        sessionId: session.sessionId,
        expiresAt: session.expiresAt,
        redirectTo: ROLE_DASHBOARD_MAP[USER_ROLES.CITIZEN],
      });
    }

    const existingCitizen = db.users['usr-demo-citizen-001']!;
    db.activeUserId = existingCitizen.id;
    return jsonOk({
      user: existingCitizen,
      isNewUser: false,
      redirectTo: ROLE_DASHBOARD_MAP[USER_ROLES.CITIZEN],
    });
  }),

  http.post(apiPattern(API_ENDPOINTS.AUTH.COMPLETE_PROFILE), async ({ request }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;

    const currentUser = resolveRequestUser(request);
    if (!currentUser) {
      return jsonError(401, 'UNAUTHORIZED', 'errors.api.unauthorized');
    }

    const body = (await request.json().catch(() => ({}))) as {
      fullName?: string;
      wardNumber?: string;
      preferredLocale?: 'hi' | 'en';
    };

    const fullName = (body.fullName ?? '').trim();
    if (fullName.length < 2) {
      return jsonError(422, 'VALIDATION_ERROR', 'errors.api.validation', {
        fullName: ['validation.minLength'],
      });
    }

    const db = getMockDb();
    const updatedUser = {
      ...currentUser,
      fullName,
      wardNumber: (body.wardNumber ?? currentUser.wardNumber ?? '01').trim(),
      preferredLocale: body.preferredLocale ?? currentUser.preferredLocale,
      isProfileComplete: true,
    };
    db.users[currentUser.id] = updatedUser;

    return jsonOk({ user: updatedUser });
  }),

  http.post(apiPattern(API_ENDPOINTS.AUTH.VERIFY_INVITATION), async ({ request }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;

    const body = (await request.json().catch(() => ({}))) as { code?: string };
    const code = (body.code ?? '').trim().toUpperCase();
    const invitation = MOCK_INVITATIONS.find((item) => item.code === code);

    if (!invitation) {
      return jsonError(404, 'NOT_FOUND', 'auth.invalidInvitationError');
    }

    if (invitation.status === 'EXPIRED') {
      return jsonError(410, 'BAD_REQUEST', 'auth.expiredInvitationError');
    }

    const db = getMockDb();
    if (invitation.status === 'PENDING') {
      const pendingUser = {
        id: invitation.userId,
        fullName: invitation.fullName,
        role: invitation.role,
        villageId: db.village.id,
        panchayatId: 'GP-001',
        preferredLocale: 'hi' as const,
        isProfileComplete: true,
        maskedMobile: '******2299',
      };
      db.users[pendingUser.id] = pendingUser;
      db.activeUserId = pendingUser.id;
      return jsonOk({ status: 'PENDING', invitation, user: pendingUser });
    }

    if (invitation.status === 'DENIED') {
      return jsonOk({ status: 'DENIED', invitation, user: null });
    }

    const approvedAccount = MOCK_ROLE_ACCOUNTS[invitation.role];
    db.users[approvedAccount.id] = { ...approvedAccount, panchayatId: 'GP-001' };
    db.activeUserId = approvedAccount.id;
    return jsonOk({ status: 'APPROVED', invitation, user: db.users[approvedAccount.id] });
  }),

  http.post(apiPattern(API_ENDPOINTS.AUTH.ADMIN_LOGIN), async ({ request }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;

    const body = (await request.json().catch(() => ({}))) as {
      adminId?: string;
      passcode?: string;
    };
    const adminId = (body.adminId ?? '').trim();
    const passcode = (body.passcode ?? '').trim();

    if (!adminId || passcode.length < 6) {
      return jsonError(422, 'VALIDATION_ERROR', 'errors.api.validation', {
        adminId: ['validation.required'],
      });
    }

    const adminIdentity = findIdentityUserById('usr-demo-admin-001');
    const validIdentityLogin =
      Boolean(adminIdentity) &&
      (adminId.toUpperCase() === adminIdentity!.loginId ||
        (Boolean(adminIdentity!.email) && adminId.toLowerCase() === adminIdentity!.email!.toLowerCase())) &&
      verifyUserPassword(adminIdentity!.id, passcode);

    if (!validIdentityLogin || !adminIdentity) {
      return jsonError(401, 'UNAUTHORIZED', 'auth.invalidAdminCredentials');
    }

    const session = createUserSession(adminIdentity);
    const db = getMockDb();
    db.users[adminIdentity.id] = { ...adminIdentity };
    db.activeUserId = adminIdentity.id;

    appendIdentityAudit({
      actorId: adminIdentity.id,
      actorName: adminIdentity.fullName,
      actorLoginId: adminIdentity.loginId,
      actorRole: adminIdentity.role,
      panchayatId: adminIdentity.panchayatId,
      targetUserId: adminIdentity.id,
      targetLoginId: adminIdentity.loginId,
      action: 'ADMIN_LOGIN',
      module: 'AUTH',
      details: `TAVQEN Admin console authenticated (${adminIdentity.loginId})`,
      result: 'SUCCESS',
    });

    return jsonOk({
      user: sanitizeUserForClient(adminIdentity),
      redirectTo: ROLE_DASHBOARD_MAP[USER_ROLES.TAVQEN_ADMIN],
      sessionId: session.sessionId,
      expiresAt: session.expiresAt,
    });
  }),

  http.post(apiPattern(API_ENDPOINTS.AUTH.LOGOUT), async ({ request }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;

    const actor = resolveAuthenticatedActor(request);
    if (!actor.errorStatus && actor.user) {
      revokeSessionById(actor.sessionId);
      appendIdentityAudit({
        actorId: actor.user.id,
        actorName: actor.user.fullName,
        actorLoginId: actor.user.loginId,
        actorRole: actor.user.role,
        panchayatId: actor.user.panchayatId,
        action: 'LOGOUT',
        module: 'AUTH',
        details: `Session ended for ${actor.user.loginId}`,
        result: 'SUCCESS',
      });
    } else {
      revokeSessionById(null);
    }

    const db = getMockDb();
    db.activeUserId = null;
    return jsonOk({ loggedOut: true });
  }),

  http.post(apiPattern(API_ENDPOINTS.AUTH.LOGOUT_ALL), async ({ request }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;

    const actor = resolveAuthenticatedActor(request);
    if (!actor.errorStatus && actor.user) {
      revokeUserSessions(actor.user.id);
    }
    revokeSessionById(null);
    getMockDb().activeUserId = null;
    return jsonOk({ loggedOutAll: true });
  }),

  http.post(apiPattern(API_ENDPOINTS.AUTH.REFRESH), async ({ request }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;

    const auth = resolveAuthenticatedActor(request);
    if (auth.errorStatus || !auth.user) {
      return jsonError(401, 'UNAUTHORIZED', auth.errorKey ?? 'errors.api.unauthorized');
    }

    const session = createUserSession(auth.user);
    return jsonOk({
      user: sanitizeUserForClient(auth.user),
      sessionId: session.sessionId,
      expiresAt: session.expiresAt,
      redirectTo: ROLE_DASHBOARD_MAP[auth.user.role],
    });
  }),

  http.post(apiPattern(API_ENDPOINTS.AUTH.OTP_REQUEST), async ({ request }) => {
    const body = (await request.json().catch(() => ({}))) as { identifier?: string; mobile?: string };
    const raw = (body.mobile ?? body.identifier ?? '').trim();
    const digits = raw.replace(/\D/g, '');
    return jsonOk({
      sent: true,
      maskedTarget: digits.length >= 4 ? maskMobile(digits) : raw,
      expiresInSeconds: 180,
      isDemoMode: true,
    });
  }),

  http.post(apiPattern(API_ENDPOINTS.AUTH.OTP_VERIFY), async ({ request }) => {
    const body = (await request.json().catch(() => ({}))) as { otp?: string };
    if ((body.otp ?? '').trim() !== DEMO_VALID_OTP) {
      return jsonError(422, 'VALIDATION_ERROR', 'auth.invalidOtpError', {
        otp: ['auth.invalidOtpError'],
      });
    }
    return jsonOk({ verified: true });
  }),

  http.post(apiPattern(API_ENDPOINTS.AUTH.REGISTER_VERIFY_PHONE), async ({ request }) => {
    const body = (await request.json().catch(() => ({}))) as { mobile?: string; otp?: string };
    const mobile = (body.mobile ?? '').replace(/\D/g, '');
    if (!/^[6-9]\d{9}$/.test(mobile)) {
      return jsonError(422, 'VALIDATION_ERROR', 'validation.invalidMobile');
    }
    if ((body.otp ?? '').trim() !== DEMO_VALID_OTP) {
      return jsonError(422, 'VALIDATION_ERROR', 'auth.invalidOtpError', { otp: ['auth.invalidOtpError'] });
    }
    return jsonOk({ phoneVerified: true });
  }),

  http.post(apiPattern(API_ENDPOINTS.AUTH.REGISTER_VERIFY_EMAIL), async ({ request }) => {
    const body = (await request.json().catch(() => ({}))) as { email?: string; otp?: string };
    const email = (body.email ?? '').trim().toLowerCase();
    if (!email || !email.includes('@')) {
      return jsonError(422, 'VALIDATION_ERROR', 'validation.invalidEmail');
    }
    if ((body.otp ?? '').trim() !== DEMO_VALID_OTP) {
      return jsonError(422, 'VALIDATION_ERROR', 'auth.invalidOtpError', { emailOtp: ['auth.invalidOtpError'] });
    }
    return jsonOk({ emailVerified: true });
  }),

  http.get(apiPattern(API_ENDPOINTS.AUTH.ME), async ({ request }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;

    const auth = resolveAuthenticatedActor(request);
    if (!auth.errorStatus && auth.user) {
      return jsonOk({ user: sanitizeUserForClient(auth.user), sessionId: auth.sessionId });
    }

    if (auth.errorStatus) {
      return jsonError(
        auth.errorStatus,
        auth.errorStatus === 401 ? 'UNAUTHORIZED' : 'FORBIDDEN',
        auth.errorKey ?? 'errors.api.unauthorized',
      );
    }

    const legacyUser = resolveRequestUser(request);
    if (!legacyUser) {
      return jsonError(401, 'UNAUTHORIZED', 'errors.api.unauthorized');
    }
    return jsonOk({ user: legacyUser });
  }),

  http.get(apiPattern(API_ENDPOINTS.ME.PROFILE), async ({ request }) => {
    const auth = resolveAuthenticatedActor(request);
    if (auth.errorStatus || !auth.user) {
      return jsonError(
        auth.errorStatus ?? 401,
        auth.errorStatus === 403 ? 'FORBIDDEN' : 'UNAUTHORIZED',
        auth.errorKey ?? 'errors.api.unauthorized',
      );
    }
    return jsonOk({ user: sanitizeUserForClient(auth.user), sessionId: auth.sessionId });
  }),

  http.get(apiPattern(API_ENDPOINTS.ME.MEMBERSHIPS), async ({ request }) => {
    const auth = resolveAuthenticatedActor(request);
    if (auth.errorStatus || !auth.user) {
      return jsonError(401, 'UNAUTHORIZED', auth.errorKey ?? 'errors.api.unauthorized');
    }
    return jsonOk({
      memberships: [
        {
          panchayatId: auth.user.panchayatId,
          panchayatCode: auth.user.panchayatCode ?? 'UMW001',
          panchayatName: auth.user.panchayatName ?? auth.user.villageName,
          role: auth.user.role,
          wardScope: auth.user.wardScope ?? 'ALL',
          wardIds: auth.user.wardIds ?? [],
          permissions: auth.user.permissions,
          status: auth.user.status,
        },
      ],
    });
  }),
];

const ROUTES_FALLBACK = {
  CITIZEN_HOME: '/citizen/dashboard',
  BUSINESS_PENDING: '/business/pending-verification',
} as const;
