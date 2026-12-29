import { http } from 'msw';
import { API_ENDPOINTS } from '@/services/api/endpoints';
import { getMockDb, resolveRequestUser } from '../data/mock-db';
import { findIdentityUserById, persistIdentityMockDb } from '../data/users';
import { applySimulationMode, resolveSimulationMode } from '../fixtures/simulation';
import { apiPattern, jsonError, jsonOk } from '../utils/mock-helpers';

export const profileHandlers = [
  http.get(apiPattern(API_ENDPOINTS.PROFILE.GET), async ({ request }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;

    const actor = resolveRequestUser(request);
    if (!actor) {
      return jsonError(401, 'UNAUTHORIZED', 'errors.api.unauthorized');
    }

    return jsonOk(actor);
  }),

  http.get(apiPattern(API_ENDPOINTS.ME.PROFILE_UPDATE), async ({ request }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;

    const actor = resolveRequestUser(request);
    if (!actor) {
      return jsonError(401, 'UNAUTHORIZED', 'errors.api.unauthorized');
    }

    return jsonOk(actor);
  }),

  http.patch(apiPattern(API_ENDPOINTS.ME.PROFILE_UPDATE), async ({ request }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;

    const actor = resolveRequestUser(request);
    if (!actor) {
      return jsonError(401, 'UNAUTHORIZED', 'errors.api.unauthorized');
    }

    const body = (await request.json().catch(() => ({}))) as {
      fullName?: string;
      gender?: 'MALE' | 'FEMALE' | 'OTHER';
      dob?: string;
      guardianName?: string;
      address?: string;
      occupation?: string;
      villageName?: string;
      wardNumber?: string;
      preferredLocale?: 'hi' | 'en';
      avatarUrl?: string | null;
      expectedVersion?: number;
    };

    const currentVersion = actor.version ?? 1;
    if (body.expectedVersion !== undefined && body.expectedVersion !== currentVersion) {
      return jsonError(409, 'CONFLICT', 'errors.api.conflict');
    }

    const db = getMockDb();
    const updated = {
      ...actor,
      fullName: body.fullName?.trim() || actor.fullName,
      gender: body.gender ?? actor.gender,
      dob: body.dob !== undefined ? body.dob : actor.dob,
      guardianName: body.guardianName !== undefined ? body.guardianName.trim() : actor.guardianName,
      address: body.address !== undefined ? body.address.trim() : actor.address,
      occupation: body.occupation !== undefined ? body.occupation.trim() : actor.occupation,
      villageName: body.villageName !== undefined ? body.villageName.trim() : actor.villageName,
      wardNumber: body.wardNumber ?? actor.wardNumber,
      preferredLocale: body.preferredLocale ?? actor.preferredLocale,
      avatarUrl: body.avatarUrl !== undefined ? (body.avatarUrl ?? undefined) : actor.avatarUrl,
      version: currentVersion + 1,
      isProfileComplete: true,
    };
    db.users[actor.id] = updated;
    const identityUser = findIdentityUserById(actor.id);
    if (identityUser) {
      identityUser.fullName = updated.fullName;
      identityUser.wardNumber = updated.wardNumber;
      identityUser.preferredLocale = updated.preferredLocale;
      identityUser.isProfileComplete = true;
      if (body.avatarUrl !== undefined) {
        identityUser.avatarUrl = updated.avatarUrl;
      }
      if (updated.address !== undefined) identityUser.address = updated.address;
      if (updated.gender !== undefined) identityUser.gender = updated.gender;
      if (updated.dob !== undefined) identityUser.dob = updated.dob;
      if (updated.guardianName !== undefined) identityUser.guardianName = updated.guardianName;
      if (updated.occupation !== undefined) identityUser.occupation = updated.occupation;
      identityUser.version = updated.version;
      identityUser.updatedAt = new Date().toISOString();
      persistIdentityMockDb();
    }
    return jsonOk(updated);
  }),

  http.get(apiPattern(API_ENDPOINTS.ME.PROFILE), async ({ request }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;

    const actor = resolveRequestUser(request);
    if (!actor) {
      return jsonError(401, 'UNAUTHORIZED', 'errors.api.unauthorized');
    }

    return jsonOk(actor);
  }),

  http.patch(apiPattern(API_ENDPOINTS.ME.PROFILE), async ({ request }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;

    const actor = resolveRequestUser(request);
    if (!actor) {
      return jsonError(401, 'UNAUTHORIZED', 'errors.api.unauthorized');
    }

    const body = (await request.json().catch(() => ({}))) as {
      fullName?: string;
      gender?: 'MALE' | 'FEMALE' | 'OTHER';
      dob?: string;
      guardianName?: string;
      address?: string;
      occupation?: string;
      villageName?: string;
      wardNumber?: string;
      preferredLocale?: 'hi' | 'en';
      avatarUrl?: string | null;
      expectedVersion?: number;
    };

    const currentVersion = actor.version ?? 1;
    if (body.expectedVersion !== undefined && body.expectedVersion !== currentVersion) {
      return jsonError(409, 'CONFLICT', 'errors.api.conflict');
    }

    const fullName = body.fullName !== undefined ? body.fullName.trim() : actor.fullName;
    if (fullName.length < 2) {
      return jsonError(422, 'VALIDATION_ERROR', 'errors.api.validation', {
        fullName: ['validation.minLength'],
      });
    }

    const db = getMockDb();
    const updated = {
      ...actor,
      fullName,
      gender: body.gender ?? actor.gender,
      dob: body.dob !== undefined ? body.dob : actor.dob,
      guardianName: body.guardianName !== undefined ? body.guardianName.trim() : actor.guardianName,
      address: body.address !== undefined ? body.address.trim() : actor.address,
      occupation: body.occupation !== undefined ? body.occupation.trim() : actor.occupation,
      villageName: body.villageName !== undefined ? body.villageName.trim() : actor.villageName,
      wardNumber: body.wardNumber ?? actor.wardNumber,
      preferredLocale: body.preferredLocale ?? actor.preferredLocale,
      avatarUrl: body.avatarUrl !== undefined ? (body.avatarUrl ?? undefined) : actor.avatarUrl,
      version: currentVersion + 1,
      isProfileComplete: true,
    };
    db.users[actor.id] = updated;
    const identityUser = findIdentityUserById(actor.id);
    if (identityUser) {
      identityUser.fullName = updated.fullName;
      identityUser.wardNumber = updated.wardNumber;
      identityUser.preferredLocale = updated.preferredLocale;
      identityUser.isProfileComplete = true;
      if (body.avatarUrl !== undefined) {
        identityUser.avatarUrl = updated.avatarUrl;
      }
      if (updated.address !== undefined) identityUser.address = updated.address;
      if (updated.gender !== undefined) identityUser.gender = updated.gender;
      if (updated.dob !== undefined) identityUser.dob = updated.dob;
      if (updated.guardianName !== undefined) identityUser.guardianName = updated.guardianName;
      if (updated.occupation !== undefined) identityUser.occupation = updated.occupation;
      identityUser.version = updated.version;
      identityUser.updatedAt = new Date().toISOString();
      persistIdentityMockDb();
    }
    return jsonOk(updated);
  }),

  http.patch(apiPattern(API_ENDPOINTS.PROFILE.UPDATE), async ({ request }) => {
    const simulated = await applySimulationMode(resolveSimulationMode(request.url));
    if (simulated) return simulated;

    const actor = resolveRequestUser(request);
    if (!actor) {
      return jsonError(401, 'UNAUTHORIZED', 'errors.api.unauthorized');
    }

    const body = (await request.json().catch(() => ({}))) as {
      fullName?: string;
      wardNumber?: string;
      preferredLocale?: 'hi' | 'en';
    };

    const fullName = body.fullName !== undefined ? body.fullName.trim() : actor.fullName;
    if (fullName.length < 2) {
      return jsonError(422, 'VALIDATION_ERROR', 'errors.api.validation', {
        fullName: ['validation.minLength'],
      });
    }

    const db = getMockDb();
    const updated = {
      ...actor,
      fullName,
      wardNumber: body.wardNumber ?? actor.wardNumber,
      preferredLocale: body.preferredLocale ?? actor.preferredLocale,
      isProfileComplete: true,
    };
    db.users[actor.id] = updated;
    const identityUser = findIdentityUserById(actor.id);
    if (identityUser) {
      identityUser.fullName = updated.fullName;
      identityUser.wardNumber = updated.wardNumber;
      identityUser.preferredLocale = updated.preferredLocale;
      identityUser.isProfileComplete = true;
      identityUser.updatedAt = new Date().toISOString();
      persistIdentityMockDb();
    }

    return jsonOk(updated);
  }),
];
