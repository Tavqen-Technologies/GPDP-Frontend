import { http } from 'msw';
import { API_ENDPOINTS } from '@/services/api/endpoints';
import { USER_ROLES } from '@/types';
import { maskMobile } from '@/utils/mask-mobile';
import {
  DEMO_EXPIRED_OTP,
  DEMO_PHONE_PRESETS,
  DEMO_VALID_OTP,
  getMockDb,
  resolveRequestUser,
} from '../data/mock-db';
import { applySimulationMode, resolveSimulationMode } from '../fixtures/simulation';
import { apiPattern, jsonError, jsonOk } from '../utils/mock-helpers';

export const authHandlers = [
  http.post(apiPattern(API_ENDPOINTS.AUTH.SEND_OTP), async ({ request }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;

    const body = (await request.json().catch(() => ({}))) as { mobile?: string };
    const mobile = (body.mobile ?? '').replace(/\D/g, '');
    if (!/^[6-9]\d{9}$/.test(mobile)) {
      return jsonError(422, 'VALIDATION_ERROR', 'errors.api.validation', {
        mobile: ['validation.invalidMobile'],
      });
    }

    const db = getMockDb();
    db.otpRequests[mobile] = { mobile, requestedAt: Date.now() };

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
    };
    const mobile = (body.mobile ?? '').replace(/\D/g, '');
    const otp = (body.otp ?? '').trim();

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

  http.post(apiPattern(API_ENDPOINTS.AUTH.LOGOUT), async ({ request }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;

    getMockDb().activeUserId = null;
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
