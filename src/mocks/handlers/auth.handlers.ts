import { http } from 'msw';
import { API_ENDPOINTS } from '@/services/api/endpoints';
import { USER_ROLES } from '@/types';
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
import { applySimulationMode, resolveSimulationMode } from '../fixtures/simulation';
import { apiPattern, jsonError, jsonOk } from '../utils/mock-helpers';

export const authHandlers = [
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

    if (flow === 'BUSINESS') {
      const isNewBusiness = mobile === DEMO_PHONE_PRESETS.NEW_BUSINESS;
      if (isNewBusiness) {
        const newBizId = `usr-biz-${mobile.slice(-4)}`;
        const existingBizNew = db.users[newBizId];
        const newUser = existingBizNew ?? {
          id: newBizId,
          fullName: 'नया व्यवसाय (डेमो)',
          role: USER_ROLES.BUSINESS_OWNER,
          villageId: db.village.id,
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
      db.users[existingBiz.id] = { ...existingBiz, maskedMobile: maskMobile(mobile) };
      db.activeUserId = existingBiz.id;
      return jsonOk({ user: db.users[existingBiz.id], isNewUser: false });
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
        preferredLocale: 'hi' as const,
        isProfileComplete: false,
        maskedMobile: maskMobile(mobile),
      };
      db.users[newCitizenId] = newUser;
      db.savedNoticeIdsByUser[newCitizenId] = db.savedNoticeIdsByUser[newCitizenId] ?? [];
      db.activeUserId = newCitizenId;
      return jsonOk({ user: newUser, isNewUser: !newUser.isProfileComplete });
    }

    const existingCitizen = db.users['usr-demo-citizen-001']!;
    db.activeUserId = existingCitizen.id;
    return jsonOk({ user: existingCitizen, isNewUser: false });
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
    db.users[approvedAccount.id] = { ...approvedAccount };
    db.activeUserId = approvedAccount.id;
    return jsonOk({ status: 'APPROVED', invitation, user: approvedAccount });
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

    // Explicit synthetic rejection test condition without hardcoding real admin credentials
    if (adminId.toLowerCase().includes('invalid') || passcode === 'invalid-demo') {
      return jsonError(401, 'UNAUTHORIZED', 'auth.invalidAdminCredentials');
    }

    const db = getMockDb();
    const adminUser = MOCK_ROLE_ACCOUNTS[USER_ROLES.TAVQEN_ADMIN];
    db.users[adminUser.id] = { ...adminUser };
    db.activeUserId = adminUser.id;
    return jsonOk({ user: adminUser });
  }),

  http.post(apiPattern(API_ENDPOINTS.AUTH.LOGOUT), async ({ request }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;

    const db = getMockDb();
    db.activeUserId = null;
    return jsonOk({ loggedOut: true });
  }),

  http.get(apiPattern(API_ENDPOINTS.AUTH.ME), async ({ request }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;

    const user = resolveRequestUser(request);
    if (!user) {
      return jsonError(401, 'UNAUTHORIZED', 'errors.api.unauthorized');
    }

    return jsonOk({ user });
  }),
];
