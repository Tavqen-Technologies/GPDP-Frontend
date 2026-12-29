// @vitest-environment node
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { API_ENDPOINTS } from '@/services/api/endpoints';
import { apiClient, configureApiAuthHooks } from '@/services/api/client';
import { getIdentityMockDb, resetIdentityMockDb } from '@/mocks/data/users';
import { getMockDb, resetMockDb } from '@/mocks/data/mock-db';
import { getWorkforceMockDb, resetWorkforceMockDb } from '@/mocks/data/workforce-db';
import { getSarpanchMockDb, resetSarpanchMockDb } from '@/features/sarpanch/data/sarpanch-mock-db';
import { getCrossRoleMockDb, resetCrossRoleMockDb } from '@/features/portals/data/cross-role-mock-db';
import { USER_ROLES } from '@/types';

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
  const payload = res.data.data;
  setActiveSession(payload.sessionId);
  return payload;
}

describe('Phase 2 Operational Audit, Cleanup, RBAC & Cross-Role Sync', () => {
  beforeAll(() => {
    apiClient.defaults.adapter = 'fetch';
  });

  afterEach(() => {
    setActiveSession(null);
    resetIdentityMockDb();
    resetMockDb(false);
    resetWorkforceMockDb(false);
    resetSarpanchMockDb(false);
    resetCrossRoleMockDb(false);
  });

  it('preserves all user accounts and master data while removing dummy operational records', () => {
    const identityDb = getIdentityMockDb();
    expect(identityDb.users.length).toBeGreaterThanOrEqual(6);
    expect(identityDb.users.some((u) => u.email === 'admin@gmail.com')).toBe(true);
    expect(identityDb.users.some((u) => u.email === 'sarpunch.umarwada@gmail.com')).toBe(true);
    expect(identityDb.users.some((u) => u.email === 'citizen.umarwada@gmail.com')).toBe(true);

    const mockDb = getMockDb();
    expect(mockDb.complaints).toHaveLength(0);
    expect(mockDb.notices).toHaveLength(0);
    expect(mockDb.meetings).toHaveLength(0);
    expect(mockDb.projects).toHaveLength(0);
    expect(mockDb.wards.length).toBeGreaterThan(0);
    expect(mockDb.schemes.length).toBeGreaterThan(0);
    expect(mockDb.members.length).toBeGreaterThan(0);

    const workforceDb = getWorkforceMockDb();
    expect(workforceDb.projects).toHaveLength(0);
    expect(workforceDb.labours).toHaveLength(0);
    expect(workforceDb.attendanceSheets).toHaveLength(0);
    expect(workforceDb.documents).toHaveLength(0);
    expect(workforceDb.workReports).toHaveLength(0);

    const sarpanchDb = getSarpanchMockDb();
    expect(sarpanchDb.approvals).toHaveLength(0);
    expect(sarpanchDb.complaints).toHaveLength(0);
    expect(sarpanchDb.notices).toHaveLength(0);
    expect(sarpanchDb.wards.length).toBeGreaterThan(0);

    const crossDb = getCrossRoleMockDb();
    expect(crossDb.recordsByRole.sachiv).toHaveLength(0);
    expect(crossDb.recordsByRole.mate).toHaveLength(0);
    expect(crossDb.activities).toHaveLength(0);
  });

  it('supports worksite creation, Mate assignment, labour registration, and GRS attendance verification', async () => {
    // Sarpanch creates Sachiv; Sachiv creates GRS; GRS creates Mate
    await loginStaff('sarpunch.umarwada@gmail.com', 'sarpunch@2026');
    await apiClient.post(API_ENDPOINTS.USERS.LIST, {
      fullName: 'Audit Sachiv',
      email: 'audit.sachiv@gpdp.test',
      mobile: '9822001001',
      role: USER_ROLES.SACHIV,
      initialPassword: 'UserPass@2026',
      confirmPassword: 'UserPass@2026',
    });

    await loginStaff('audit.sachiv@gpdp.test', 'UserPass@2026');
    await apiClient.post(API_ENDPOINTS.USERS.LIST, {
      fullName: 'Audit GRS',
      email: 'audit.grs@gpdp.test',
      mobile: '9822001002',
      role: USER_ROLES.GRS,
      initialPassword: 'UserPass@2026',
      confirmPassword: 'UserPass@2026',
    });

    await loginStaff('audit.grs@gpdp.test', 'UserPass@2026');
    const mateRes = await apiClient.post(API_ENDPOINTS.USERS.LIST, {
      fullName: 'Audit Mate',
      email: 'audit.mate@gpdp.test',
      mobile: '9822001003',
      role: USER_ROLES.MATE,
      wardNumber: '04',
      initialPassword: 'UserPass@2026',
      confirmPassword: 'UserPass@2026',
    });
    const mateId = mateRes.data.data.user.id;

    // GRS sees eligible Mates and creates a worksite without automatic Mate assignment
    const matesList = await apiClient.get(API_ENDPOINTS.WORKFORCE.MATES);
    expect(matesList.data.data.items.some((m: { id: string }) => m.id === mateId)).toBe(true);

    const createWorksite = await apiClient.post(API_ENDPOINTS.WORKFORCE.PROJECTS, {
      titleHi: 'वार्ड 04 नाली निर्माण कार्य',
      worksiteNameHi: 'वार्ड 04 मुख्य मार्ग',
      wardNumber: '04',
    });
    const projectId = createWorksite.data.data.project.id;

    // Before assignment, Audit Mate sees 0 worksites and cannot assign Mates
    await loginStaff('audit.mate@gpdp.test', 'UserPass@2026');
    const mateProjectsBefore = await apiClient.get(API_ENDPOINTS.WORKFORCE.PROJECTS);
    expect(mateProjectsBefore.data.data.items).toHaveLength(0);
    await expect(
      apiClient.post(API_ENDPOINTS.WORKFORCE.ASSIGN_PROJECT_MATE(projectId), { mateId }),
    ).rejects.toMatchObject({ status: 403 });

    // GRS assigns Audit Mate to the worksite
    await loginStaff('audit.grs@gpdp.test', 'UserPass@2026');
    const assignRes = await apiClient.post(API_ENDPOINTS.WORKFORCE.ASSIGN_PROJECT_MATE(projectId), {
      mateId,
    });
    expect(assignRes.data.data.project.assignedMateId).toBe(mateId);
    expect(assignRes.data.data.project.assignedMateName).toBe('Audit Mate');

    // Audit Mate now sees the worksite, registers a labour, and submits attendance
    await loginStaff('audit.mate@gpdp.test', 'UserPass@2026');
    const mateProjectsAfter = await apiClient.get(API_ENDPOINTS.WORKFORCE.PROJECTS);
    expect(mateProjectsAfter.data.data.items).toHaveLength(1);

    const labourRes = await apiClient.post(API_ENDPOINTS.WORKFORCE.LABOURS, {
      fullName: 'Ramesh Verma',
      mobile: '9822001099',
      wardNumber: '04',
      address: 'Ward 04, Umarwada',
      jobCardNumber: 'MP-21-004-004-901',
      category: 'UNSKILLED',
      projectId,
    });
    const labourId = labourRes.data.data.labour.id;

    const dashRes = await apiClient.get(API_ENDPOINTS.WORKFORCE.DASHBOARD);
    expect(dashRes.data.data.stats.totalRegisteredLabours).toBe(1);

    const attRes = await apiClient.post(API_ENDPOINTS.WORKFORCE.ATTENDANCE, {
      projectId,
      attendanceDate: '2026-12-29',
      mode: 'SUBMITTED',
      rows: [{ labourId, status: 'PRESENT' }],
    });
    const sheetId = attRes.data.data.sheet.id;
    expect(attRes.data.data.sheet.status).toBe('SUBMITTED');

    // GRS verifies the submitted attendance, reflecting in Mate history
    await loginStaff('audit.grs@gpdp.test', 'UserPass@2026');
    const verifyRes = await apiClient.post(API_ENDPOINTS.WORKFORCE.ATTENDANCE_VERIFY(sheetId), {});
    expect(verifyRes.data.data.sheet.status).toBe('VERIFIED');

    await loginStaff('audit.mate@gpdp.test', 'UserPass@2026');
    const mateAttList = await apiClient.get(API_ENDPOINTS.WORKFORCE.ATTENDANCE);
    expect(mateAttList.data.data.items[0].status).toBe('VERIFIED');
  });

  it('enforces RBAC on Sarpanch & Portal handlers and syncs complaints and published notices with Citizen', async () => {
    // Unauthenticated access to Sarpanch & Portal mutation endpoints must fail
    await expect(
      apiClient.get(API_ENDPOINTS.SARPANCH.COMPLAINTS, {
        headers: { 'x-mock-user-id': 'anonymous' },
      }),
    ).rejects.toMatchObject({ status: 401 });
    await expect(
      apiClient.post(
        '/portals/sachiv/modules/notices/action',
        {
          actionType: 'CREATE_RECORD',
          titleHi: 'Unauthorized Notice',
        },
        { headers: { 'x-mock-user-id': 'anonymous' } },
      ),
    ).rejects.toMatchObject({ status: 401 });

    // Citizen registers a complaint
    const citLogin = await apiClient.post(API_ENDPOINTS.AUTH.CITIZEN_PASSWORD_LOGIN, {
      identifier: 'citizen.umarwada@gmail.com',
      password: 'Citizen@123',
    });
    setActiveSession(citLogin.data.data.sessionId);

    const cmpRes = await apiClient.post(API_ENDPOINTS.COMPLAINTS.CREATE, {
      title: 'Street light not working',
      description: 'Ward 04 main road street light is off since 3 days.',
      category: 'STREET_LIGHT',
      wardNumber: '04',
    });
    const complaintId = cmpRes.data.data.id;

    // Citizen cannot access Sarpanch complaints
    await expect(apiClient.get(API_ENDPOINTS.SARPANCH.COMPLAINTS)).rejects.toMatchObject({
      status: 403,
    });

    // Sarpanch views complaint (no +31 hardcoded offset!) and resolves it
    await loginStaff('sarpunch.umarwada@gmail.com', 'sarpunch@2026');
    const sarCmpRes = await apiClient.get(API_ENDPOINTS.SARPANCH.COMPLAINTS);
    expect(sarCmpRes.data.data.summary.resolvedThisMonth).toBe(0);
    expect(sarCmpRes.data.data.items.some((c: { id: string }) => c.id === complaintId)).toBe(true);

    await apiClient.post(`/sarpanch/complaints/${complaintId}/followup`, {
      status: 'RESOLVED',
      message: 'LED bulb replaced.',
    });

    // Citizen sees RESOLVED status in My Complaints
    const citRelogin = await apiClient.post(API_ENDPOINTS.AUTH.CITIZEN_PASSWORD_LOGIN, {
      identifier: 'citizen.umarwada@gmail.com',
      password: 'Citizen@123',
    });
    setActiveSession(citRelogin.data.data.sessionId);
    const myCmp = await apiClient.get(`/me/complaints/${complaintId}`);
    expect(myCmp.data.data.status).toBe('RESOLVED');

    // Sarpanch creates a Draft notice (hidden from Citizen), then publishes it (visible to Citizen)
    await loginStaff('sarpunch.umarwada@gmail.com', 'sarpunch@2026');
    const draftNotice = await apiClient.post(API_ENDPOINTS.SARPANCH.NOTICES, {
      titleHi: 'ग्राम सभा विशेष सूचना',
      publish: false,
    });
    const noticeId = draftNotice.data.data.id;

    const publicBefore = await apiClient.get(API_ENDPOINTS.NOTICES.LIST);
    expect(publicBefore.data.data.items.some((n: { id: string }) => n.id === noticeId)).toBe(false);

    await apiClient.post(`/sarpanch/notices/${noticeId}/review`, { action: 'PUBLISH' });
    const publicAfter = await apiClient.get(API_ENDPOINTS.NOTICES.LIST);
    expect(publicAfter.data.data.items.some((n: { id: string }) => n.id === noticeId)).toBe(true);
  });
});
