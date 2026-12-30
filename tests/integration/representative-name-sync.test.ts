// @vitest-environment node
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { API_ENDPOINTS } from '@/services/api/endpoints';
import { apiClient, configureApiAuthHooks } from '@/services/api/client';
import { resetIdentityMockDb } from '@/mocks/data/users';
import { resetMockDb } from '@/mocks/data/mock-db';
import { USER_ROLES } from '@/types';
import type { PortalRoleSlug } from '@/features/portals/types';

let activeSessionId: string | null = null;

function setActiveSession(sessionId: string | null) {
  activeSessionId = sessionId;
  configureApiAuthHooks({
    getToken: () => activeSessionId,
    getExtraHeaders: () => (activeSessionId ? { 'x-mock-session-id': activeSessionId } : null),
  });
}

async function loginStaff(identifier: string, password: string) {
  const res = await apiClient.post(API_ENDPOINTS.AUTH.STAFF_LOGIN, { identifier, password });
  setActiveSession(res.data.data.sessionId);
  return res.data.data;
}

function createTinyPngFile(name = 'rep.png'): File {
  const bytes = new Uint8Array([
    0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d,
    0x49, 0x48, 0x44, 0x52, 0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01,
    0x08, 0x06, 0x00, 0x00, 0x00, 0x1f, 0x15, 0xc4, 0x89, 0x00, 0x00, 0x00,
    0x0a, 0x49, 0x44, 0x41, 0x54, 0x78, 0x9c, 0x63, 0x00, 0x01, 0x00, 0x00,
    0x05, 0x00, 0x01, 0x0d, 0x0a, 0x2d, 0xb4, 0x00, 0x00, 0x00, 0x00, 0x49,
    0x45, 0x4e, 0x44, 0xae, 0x42, 0x60, 0x82,
  ]);
  return new File([bytes], name, { type: 'image/png' });
}

describe('Representative Name & Photo Single Source of Truth Synchronization', () => {
  beforeAll(() => {
    apiClient.defaults.adapter = 'fetch';
  });

  afterEach(() => {
    setActiveSession(null);
    resetIdentityMockDb();
    resetMockDb(false);
  });

  it('displays actual Sarpanch Umarwada name instead of hardcoded dummy names and Not Assigned for unassigned roles', async () => {
    const dashRes = await apiClient.get(API_ENDPOINTS.CITIZEN.DASHBOARD);
    const keyReps = dashRes.data.data.keyRepresentatives;
    const sarpanchRep = keyReps.find((m: { role: string }) => m.role === USER_ROLES.SARPANCH);
    expect(sarpanchRep.fullName).toBe('Sarpanch Umarwada');
    expect(sarpanchRep.fullName).not.toBe('कमला देवी उइके');
    expect(sarpanchRep.userId).toBe('usr-demo-sarpanch-001');

    // Unassigned roles show Not Assigned (not hardcoded dummy names)
    const sachivRep = keyReps.find((m: { role: string }) => m.role === USER_ROLES.SACHIV);
    expect(sachivRep.fullName).toBe('Not Assigned');
    expect(sachivRep.profileImageUrl).toBeNull();

    const membersRes = await apiClient.get(API_ENDPOINTS.CITIZEN.MEMBERS);
    const members = membersRes.data.data.items;
    const dirSarpanch = members.find((m: { role: string }) => m.role === USER_ROLES.SARPANCH);
    expect(dirSarpanch.fullName).toBe('Sarpanch Umarwada');
    expect(dirSarpanch.email).toBeUndefined();
    expect(dirSarpanch.mobile).toBeUndefined();

    const detailRes = await apiClient.get(API_ENDPOINTS.CITIZEN.MEMBER_DETAIL('mem-1'));
    expect(detailRes.data.data.fullName).toBe('Sarpanch Umarwada');

    const publicHomeRes = await apiClient.get('/public/p/UMW001/home');
    const pubSarpanch = publicHomeRes.data.data.keyRepresentatives.find(
      (m: { role: string }) => m.role === USER_ROLES.SARPANCH,
    );
    expect(pubSarpanch.fullName).toBe('Sarpanch Umarwada');
  });

  it('synchronizes profile name updates and photos across all 8 official roles, dashboard, directory, search, and wards', async () => {
    // 1. Sarpanch updates own fullName & uploads photo
    await loginStaff('sarpunch.umarwada@gmail.com', 'sarpunch@2026');
    await apiClient.patch(API_ENDPOINTS.SARPANCH.PROFILE, {
      fullName: 'Rameshwar Patel',
    });
    const sarForm = new FormData();
    sarForm.append('photo', createTinyPngFile('sarpanch.png'));
    await apiClient.post(API_ENDPOINTS.SARPANCH.PROFILE_PHOTO, sarForm, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });

    // Create Up-Sarpanch & Sachiv
    const upRes = await apiClient.post(API_ENDPOINTS.USERS.LIST, {
      fullName: 'Vikram Up-Sarpanch',
      email: 'sync.upsarpanch@gpdp.test',
      mobile: '9844001001',
      role: USER_ROLES.UP_SARPANCH,
      initialPassword: 'UserPass@2026',
      confirmPassword: 'UserPass@2026',
    });
    const sachivRes = await apiClient.post(API_ENDPOINTS.USERS.LIST, {
      fullName: 'Kiran Sachiv',
      email: 'sync.sachiv@gpdp.test',
      mobile: '9844001002',
      role: USER_ROLES.SACHIV,
      initialPassword: 'UserPass@2026',
      confirmPassword: 'UserPass@2026',
    });

    // Sachiv creates Sahayak Sachiv, Ward Panch (Ward 04), GRS, Kotwar
    await loginStaff('sync.sachiv@gpdp.test', 'UserPass@2026');
    const sahayakRes = await apiClient.post(API_ENDPOINTS.USERS.LIST, {
      fullName: 'Meena Sahayak',
      email: 'sync.sahayak@gpdp.test',
      mobile: '9844001003',
      role: USER_ROLES.SAHAYAK_SACHIV,
      initialPassword: 'UserPass@2026',
      confirmPassword: 'UserPass@2026',
    });
    const panchRes = await apiClient.post(API_ENDPOINTS.USERS.LIST, {
      fullName: 'Deepak Ward04 Panch',
      email: 'sync.panch04@gpdp.test',
      mobile: '9844001004',
      role: USER_ROLES.PANCH,
      wardNumber: '04',
      initialPassword: 'UserPass@2026',
      confirmPassword: 'UserPass@2026',
    });
    const grsRes = await apiClient.post(API_ENDPOINTS.USERS.LIST, {
      fullName: 'Anil GRS',
      email: 'sync.grs@gpdp.test',
      mobile: '9844001005',
      role: USER_ROLES.GRS,
      initialPassword: 'UserPass@2026',
      confirmPassword: 'UserPass@2026',
    });
    const kotwarRes = await apiClient.post(API_ENDPOINTS.USERS.LIST, {
      fullName: 'Mohan Kotwar',
      email: 'sync.kotwar@gpdp.test',
      mobile: '9844001006',
      role: USER_ROLES.KOTWAR,
      initialPassword: 'UserPass@2026',
      confirmPassword: 'UserPass@2026',
    });

    // GRS creates Mate
    await loginStaff('sync.grs@gpdp.test', 'UserPass@2026');
    const mateRes = await apiClient.post(API_ENDPOINTS.USERS.LIST, {
      fullName: 'Kavita Mate',
      email: 'sync.mate@gpdp.test',
      mobile: '9844001007',
      role: USER_ROLES.MATE,
      wardNumber: '09',
      initialPassword: 'UserPass@2026',
      confirmPassword: 'UserPass@2026',
    });

    // Each portal role updates their own name via PATCH /portals/:slug/profile
    const portalUpdates: Array<{ email: string; slug: PortalRoleSlug; newName: string; id: string }> = [
      { email: 'sync.upsarpanch@gpdp.test', slug: 'up-sarpanch', newName: 'Vikram Updated', id: upRes.data.data.user.id },
      { email: 'sync.sachiv@gpdp.test', slug: 'sachiv', newName: 'Kiran Updated', id: sachivRes.data.data.user.id },
      { email: 'sync.sahayak@gpdp.test', slug: 'sahayak-sachiv', newName: 'Meena Updated', id: sahayakRes.data.data.user.id },
      { email: 'sync.panch04@gpdp.test', slug: 'panch', newName: 'Deepak Updated', id: panchRes.data.data.user.id },
      { email: 'sync.grs@gpdp.test', slug: 'grs', newName: 'Anil Updated', id: grsRes.data.data.user.id },
      { email: 'sync.kotwar@gpdp.test', slug: 'kotwar', newName: 'Mohan Updated', id: kotwarRes.data.data.user.id },
      { email: 'sync.mate@gpdp.test', slug: 'mate', newName: 'Kavita Updated', id: mateRes.data.data.user.id },
    ];

    for (const item of portalUpdates) {
      await loginStaff(item.email, 'UserPass@2026');
      await apiClient.patch(API_ENDPOINTS.PORTALS.PROFILE(item.slug), {
        fullName: item.newName,
      });
    }

    // Verify Citizen Dashboard keyRepresentatives show updated names + Sarpanch photo
    const dashRes = await apiClient.get(API_ENDPOINTS.CITIZEN.DASHBOARD);
    const keyReps = dashRes.data.data.keyRepresentatives;
    expect(keyReps.find((m: { role: string }) => m.role === USER_ROLES.SARPANCH).fullName).toBe('Rameshwar Patel');
    expect(keyReps.find((m: { role: string }) => m.role === USER_ROLES.SARPANCH).profileImageUrl).toMatch(/^data:image\/png;base64,/);
    expect(keyReps.find((m: { role: string }) => m.role === USER_ROLES.SACHIV).fullName).toBe('Kiran Updated');
    expect(keyReps.find((m: { role: string }) => m.role === USER_ROLES.SAHAYAK_SACHIV).fullName).toBe('Meena Updated');

    // Verify Members Directory (including Mate!) and Member Detail
    const membersRes = await apiClient.get(API_ENDPOINTS.CITIZEN.MEMBERS, { params: { limit: 50 } });
    const members = membersRes.data.data.items;
    expect(members.find((m: { role: string }) => m.role === USER_ROLES.UP_SARPANCH).fullName).toBe('Vikram Updated');
    expect(members.find((m: { role: string }) => m.role === USER_ROLES.GRS).fullName).toBe('Anil Updated');
    expect(members.find((m: { role: string }) => m.role === USER_ROLES.KOTWAR).fullName).toBe('Mohan Updated');
    expect(members.find((m: { role: string }) => m.role === USER_ROLES.MATE).fullName).toBe('Kavita Updated');

    // Search by updated name works
    const searchRes = await apiClient.get(API_ENDPOINTS.CITIZEN.MEMBERS, {
      params: { search: 'Kavita Updated' },
    });
    expect(searchRes.data.data.items).toHaveLength(1);
    expect(searchRes.data.data.items[0].role).toBe(USER_ROLES.MATE);

    // Ward Panch Directory reflects updated Panch name on Ward 04 and Not Assigned on Ward 01
    const villageRes = await apiClient.get(API_ENDPOINTS.CITIZEN.VILLAGE);
    const ward04 = villageRes.data.data.wards.find((w: { wardNumber: string }) => w.wardNumber === '04');
    const ward01 = villageRes.data.data.wards.find((w: { wardNumber: string }) => w.wardNumber === '01');
    expect(ward04.panchName).toBe('Deepak Updated');
    expect(ward01.panchName).toBe('Not Assigned');

    // Multi-Panchayat isolation: Rampur Sarpanch does not appear in GP-001
    expect(members.some((m: { fullName: string }) => m.fullName === 'हरीश चंद्र पटेल')).toBe(false);
  });
});
