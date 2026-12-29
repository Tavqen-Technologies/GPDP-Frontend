// @vitest-environment node
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { API_ENDPOINTS } from '@/services/api/endpoints';
import { apiClient, configureApiAuthHooks } from '@/services/api/client';
import { resetIdentityMockDb } from '@/mocks/data/users';
import { resetMockDb } from '@/mocks/data/mock-db';
import { USER_ROLES, type UserRole } from '@/types';
import type { PortalRoleSlug } from '@/features/portals/types';

let activeSessionId: string | null = null;

function setActiveSession(sessionId: string | null) {
  activeSessionId = sessionId;
  configureApiAuthHooks({
    getToken: () => activeSessionId,
    getExtraHeaders: () => (activeSessionId ? { 'x-mock-session-id': activeSessionId } : null),
  });
}

async function loginWithCredentials(identifier: string, password: string) {
  const response = await apiClient.post(API_ENDPOINTS.AUTH.STAFF_LOGIN, {
    identifier,
    password,
  });
  const payload = response.data.data;
  setActiveSession(payload.sessionId);
  return payload;
}

function createTinyPngFile(name = 'avatar.png'): File {
  const pngBytes = new Uint8Array([
    0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d,
    0x49, 0x48, 0x44, 0x52, 0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01,
    0x08, 0x06, 0x00, 0x00, 0x00, 0x1f, 0x15, 0xc4, 0x89, 0x00, 0x00, 0x00,
    0x0a, 0x49, 0x44, 0x41, 0x54, 0x78, 0x9c, 0x63, 0x00, 0x01, 0x00, 0x00,
    0x05, 0x00, 0x01, 0x0d, 0x0a, 0x2d, 0xb4, 0x00, 0x00, 0x00, 0x00, 0x49,
    0x45, 0x4e, 0x44, 0xae, 0x42, 0x60, 0x82,
  ]);
  return new File([pngBytes], name, { type: 'image/png' });
}

describe('User Profile Single Source of Truth & Auth Synchronization', () => {
  beforeAll(() => {
    apiClient.defaults.adapter = 'fetch';
  });

  afterEach(() => {
    setActiveSession(null);
    resetIdentityMockDb();
    resetMockDb();
  });

  const roleCases: Array<{
    role: UserRole;
    roleSlug?: PortalRoleSlug;
    isSarpanch?: boolean;
    fullName: string;
    email: string;
    mobile: string;
    wardNumber?: string;
  }> = [
    {
      role: USER_ROLES.SARPANCH,
      isSarpanch: true,
      fullName: 'Created Sarpanch User',
      email: 'created.sarpanch@gpdp.test',
      mobile: '9800001001',
    },
    {
      role: USER_ROLES.UP_SARPANCH,
      roleSlug: 'up-sarpanch',
      fullName: 'Created Up-Sarpanch',
      email: 'created.upsarpanch@gpdp.test',
      mobile: '9800001002',
    },
    {
      role: USER_ROLES.SACHIV,
      roleSlug: 'sachiv',
      fullName: 'Created Sachiv',
      email: 'created.sachiv@gpdp.test',
      mobile: '9800001003',
    },
    {
      role: USER_ROLES.SAHAYAK_SACHIV,
      roleSlug: 'sahayak-sachiv',
      fullName: 'Created Sahayak Sachiv',
      email: 'created.sahayak@gpdp.test',
      mobile: '9800001004',
    },
    {
      role: USER_ROLES.PANCH,
      roleSlug: 'panch',
      fullName: 'Created Ward Panch',
      email: 'created.panch@gpdp.test',
      mobile: '9800001005',
      wardNumber: '4',
    },
    {
      role: USER_ROLES.GRS,
      roleSlug: 'grs',
      fullName: 'Created GRS',
      email: 'created.grs@gpdp.test',
      mobile: '9800001006',
    },
    {
      role: USER_ROLES.KOTWAR,
      roleSlug: 'kotwar',
      fullName: 'Created Kotwar',
      email: 'created.kotwar@gpdp.test',
      mobile: '9800001007',
    },
    {
      role: USER_ROLES.MATE,
      roleSlug: 'mate',
      fullName: 'Mate',
      email: 'created.mate@gpdp.test',
      mobile: '9800001008',
    },
  ];

  it.each(roleCases)(
    'returns actual created account profile, persists edits, enforces RBAC, and syncs login email for $role',
    async ({ role, roleSlug, isSarpanch, fullName, email, mobile, wardNumber }) => {
      // 1. Authorized creator creates a new user account with a custom name (e.g. "Mate")
      if (role === USER_ROLES.SARPANCH) {
        await loginWithCredentials('admin@gmail.com', 'AdminDemo@123');
      } else if (role === USER_ROLES.UP_SARPANCH || role === USER_ROLES.SACHIV) {
        await loginWithCredentials('sarpunch.umarwada@gmail.com', 'sarpunch@2026');
      } else if (role === USER_ROLES.MATE) {
        await loginWithCredentials('sarpunch.umarwada@gmail.com', 'sarpunch@2026');
        await apiClient.post(API_ENDPOINTS.USERS.LIST, {
          fullName: 'Creator Sachiv',
          email: 'creator.sachiv.for.mate@gpdp.test',
          mobile: '9800009997',
          role: USER_ROLES.SACHIV,
          initialPassword: 'UserPass@2026',
          confirmPassword: 'UserPass@2026',
        });
        await loginWithCredentials('creator.sachiv.for.mate@gpdp.test', 'UserPass@2026');
        await apiClient.post(API_ENDPOINTS.USERS.LIST, {
          fullName: 'Creator GRS',
          email: 'creator.grs.for.mate@gpdp.test',
          mobile: '9800009998',
          role: USER_ROLES.GRS,
          initialPassword: 'UserPass@2026',
          confirmPassword: 'UserPass@2026',
        });
        await loginWithCredentials('creator.grs.for.mate@gpdp.test', 'UserPass@2026');
      } else {
        await loginWithCredentials('sarpunch.umarwada@gmail.com', 'sarpunch@2026');
        await apiClient.post(API_ENDPOINTS.USERS.LIST, {
          fullName: 'Creator Sachiv',
          email: `creator.sachiv.${role.toLowerCase()}@gpdp.test`,
          mobile: '9800009999',
          role: USER_ROLES.SACHIV,
          initialPassword: 'UserPass@2026',
          confirmPassword: 'UserPass@2026',
        });
        await loginWithCredentials(
          `creator.sachiv.${role.toLowerCase()}@gpdp.test`,
          'UserPass@2026',
        );
      }

      const createRes = await apiClient.post(API_ENDPOINTS.USERS.LIST, {
        fullName,
        email,
        mobile,
        role,
        ...(wardNumber ? { wardNumber } : {}),
        initialPassword: 'UserPass@2026',
        confirmPassword: 'UserPass@2026',
      });
      expect(createRes.status).toBe(201);
      const createdUser = createRes.data.data.user;
      expect(createdUser.fullName).toBe(fullName);
      expect(createdUser.email).toBe(email);

      // 2. Log in with the newly created account
      const loginData = await loginWithCredentials(email, 'UserPass@2026');
      expect(loginData.user.id).toBe(createdUser.id);
      expect(loginData.user.fullName).toBe(fullName);

      // 3. Verify profile endpoint returns the authenticated user's real details (not hardcoded fixtures)
      const profileEndpoint = isSarpanch
        ? API_ENDPOINTS.SARPANCH.PROFILE
        : API_ENDPOINTS.PORTALS.PROFILE(roleSlug!);

      const profileRes = await apiClient.get(profileEndpoint);
      const fetchedProfile = isSarpanch ? profileRes.data.data : profileRes.data.data.profile;
      expect(fetchedProfile.userId).toBe(createdUser.id);
      expect(fetchedProfile.fullName).toBe(fullName);
      expect(fetchedProfile.email).toBe(email);

      // 4. Protected field mutations must be rejected with 403
      await expect(
        apiClient.patch(profileEndpoint, { role: USER_ROLES.TAVQEN_ADMIN }),
      ).rejects.toMatchObject({ status: 403 });

      // 5. Update editable profile fields (fullName, officialEmail, officeHours)
      const updatedName = `${fullName} Updated`;
      const updatedOfficialEmail = `official.${email}`;
      const updatedHours = '09:30 AM - 04:30 PM';

      const patchRes = await apiClient.patch(profileEndpoint, {
        fullName: updatedName,
        officialEmail: updatedOfficialEmail,
        officeHours: updatedHours,
      });
      const patchedProfile = isSarpanch ? patchRes.data.data : patchRes.data.data.profile;
      expect(patchedProfile.fullName).toBe(updatedName);
      expect(patchedProfile.officialEmail).toBe(updatedOfficialEmail);
      expect(patchedProfile.officeHours).toBe(updatedHours);
      // Login email must remain unchanged until secure Change Login Email is completed
      expect(patchedProfile.email).toBe(email);

      // 6. Change Login Email with password verification
      const newLoginEmail = `new.${email}`;

      await expect(
        apiClient.post(API_ENDPOINTS.AUTH.CHANGE_EMAIL, {
          newEmail: newLoginEmail,
          currentPassword: 'WrongPassword@1',
        }),
      ).rejects.toMatchObject({ status: 401 });

      const changeEmailRes = await apiClient.post(API_ENDPOINTS.AUTH.CHANGE_EMAIL, {
        newEmail: newLoginEmail,
        currentPassword: 'UserPass@2026',
      });
      expect(changeEmailRes.data.data.changed).toBe(true);
      expect(changeEmailRes.data.data.email).toBe(newLoginEmail);

      // 7. Log out, verify old email fails, new email succeeds, and Forgot Password uses new email
      setActiveSession(null);

      await expect(
        apiClient.post(API_ENDPOINTS.AUTH.STAFF_LOGIN, {
          identifier: email,
          password: 'UserPass@2026',
        }),
      ).rejects.toMatchObject({ status: 401 });

      const reloginData = await loginWithCredentials(newLoginEmail, 'UserPass@2026');
      expect(reloginData.user.id).toBe(createdUser.id);
      expect(reloginData.user.fullName).toBe(updatedName);
      expect(reloginData.user.email).toBe(newLoginEmail);

      const oldForgotRes = await apiClient.post(API_ENDPOINTS.AUTH.FORGOT_PASSWORD, {
        identifier: email,
      });
      expect(oldForgotRes.data.data.loginId).toBeUndefined();
      expect(oldForgotRes.data.data.maskedMobile).toBe('******0000');

      const forgotRes = await apiClient.post(API_ENDPOINTS.AUTH.FORGOT_PASSWORD, {
        identifier: newLoginEmail,
      });
      expect(forgotRes.data.data.sent).toBe(true);
      expect(forgotRes.data.data.loginId).toBe(createdUser.loginId);
      expect(forgotRes.data.data.maskedMobile).toBe(createdUser.maskedMobile);
    },
  );

  it('isolates profile details and profile photos between two accounts sharing the same role', async () => {
    await loginWithCredentials('sarpunch.umarwada@gmail.com', 'sarpunch@2026');
    await apiClient.post(API_ENDPOINTS.USERS.LIST, {
      fullName: 'Isolation Sachiv',
      email: 'isolation.sachiv@gpdp.test',
      mobile: '9811112200',
      role: USER_ROLES.SACHIV,
      initialPassword: 'UserPass@2026',
      confirmPassword: 'UserPass@2026',
    });
    await loginWithCredentials('isolation.sachiv@gpdp.test', 'UserPass@2026');
    await apiClient.post(API_ENDPOINTS.USERS.LIST, {
      fullName: 'Isolation GRS',
      email: 'isolation.grs@gpdp.test',
      mobile: '9811112299',
      role: USER_ROLES.GRS,
      initialPassword: 'UserPass@2026',
      confirmPassword: 'UserPass@2026',
    });
    await loginWithCredentials('isolation.grs@gpdp.test', 'UserPass@2026');

    const mate1Res = await apiClient.post(API_ENDPOINTS.USERS.LIST, {
      fullName: 'Mate One',
      email: 'mate.one@gpdp.test',
      mobile: '9811112201',
      role: USER_ROLES.MATE,
      initialPassword: 'UserPass@2026',
      confirmPassword: 'UserPass@2026',
    });
    const mate2Res = await apiClient.post(API_ENDPOINTS.USERS.LIST, {
      fullName: 'Mate Two',
      email: 'mate.two@gpdp.test',
      mobile: '9811112202',
      role: USER_ROLES.MATE,
      initialPassword: 'UserPass@2026',
      confirmPassword: 'UserPass@2026',
    });

    const mate1Id = mate1Res.data.data.user.id;
    const mate2Id = mate2Res.data.data.user.id;

    // Mate One uploads a photo and updates name
    await loginWithCredentials('mate.one@gpdp.test', 'UserPass@2026');
    const formData = new FormData();
    formData.append('photo', createTinyPngFile('mate1.png'));
    const uploadRes = await apiClient.post(API_ENDPOINTS.PORTALS.PROFILE_PHOTO('mate'), formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    expect(uploadRes.data.data.profile.userId).toBe(mate1Id);
    expect(uploadRes.data.data.profile.profileImageUrl).toMatch(/^data:image\/png;base64,/);

    // Mate Two must still see Mate Two's own name and null photo (complete isolation)
    await loginWithCredentials('mate.two@gpdp.test', 'UserPass@2026');
    const mate2ProfileRes = await apiClient.get(API_ENDPOINTS.PORTALS.PROFILE('mate'));
    expect(mate2ProfileRes.data.data.profile.userId).toBe(mate2Id);
    expect(mate2ProfileRes.data.data.profile.fullName).toBe('Mate Two');
    expect(mate2ProfileRes.data.data.profile.profileImageUrl).toBeNull();
  });

  it('persists Citizen profile updates via PATCH /me/profile', async () => {
    const loginRes = await apiClient.post(API_ENDPOINTS.AUTH.CITIZEN_PASSWORD_LOGIN, {
      identifier: 'citizen.umarwada@gmail.com',
      password: 'Citizen@123',
    });
    setActiveSession(loginRes.data.data.sessionId);

    const patchRes = await apiClient.patch(API_ENDPOINTS.ME.PROFILE, {
      fullName: 'Verified Citizen Name',
      wardNumber: '5',
    });
    expect(patchRes.data.data.fullName).toBe('Verified Citizen Name');

    const meRes = await apiClient.get(API_ENDPOINTS.AUTH.ME);
    expect(meRes.data.data.user.fullName).toBe('Verified Citizen Name');
  });
});
