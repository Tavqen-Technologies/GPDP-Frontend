import { describe, expect, it, beforeEach } from 'vitest';
import {
  getCrossRoleMockDb,
  resetCrossRoleMockDb,
} from '@/features/portals/data/cross-role-mock-db';
import { portalService } from '@/features/portals';
import { getSarpanchMockDb, resetSarpanchMockDb } from '@/features/sarpanch/data/sarpanch-mock-db';
import { getMockDb, resetMockDb } from '@/mocks/data/mock-db';
import { USER_ROLES } from '@/types';

describe('Cross-Role Connected Workflows (MSW Integration)', () => {
  beforeEach(() => {
    resetMockDb();
    resetSarpanchMockDb();
    resetCrossRoleMockDb();
  });

  it('Workflow 1: Sachiv complaint resolution syncs back to Citizen complaints and notifications', async () => {
    const citizenComplaintId = getMockDb().complaints[0]!.id;
    await portalService.performAction('sachiv', 'complaints', {
      actionType: 'UPDATE_RECORD',
      recordId: citizenComplaintId,
      nextStatusKey: 'RESOLVED',
      nextStatusHi: 'निराकृत',
      nextStatusEn: 'Resolved',
      nextTone: 'completed',
      note: 'पाइपलाइन मरम्मत पूर्ण की गई।',
    });

    const updated = getMockDb().complaints.find((c) => c.id === citizenComplaintId)!;
    expect(updated.status).toBe('RESOLVED');
    expect(updated.statusTimeline.some((t) => (t.note?.hi ?? '').includes('पाइपलाइन मरम्मत'))).toBe(true);
    expect(getMockDb().notifications[0]?.category).toBe('COMPLAINT');
  });

  it('Workflow 2 & 3: Sachiv publishes notice -> Citizen notices + Kotwar alert; Panch proposal -> Sarpanch approvals', async () => {
    const beforeNotices = getMockDb().notices.length;
    await portalService.performAction('sachiv', 'notices', {
      actionType: 'CREATE_RECORD',
      titleHi: 'विशेष जल संरक्षण अभियान सूचना',
      nextStatusKey: 'PUBLISHED',
    });
    expect(getMockDb().notices.length).toBe(beforeNotices + 1);
    expect(
      getCrossRoleMockDb().notifications.some((n) => n.roleSlug === 'kotwar' && n.message.hi.includes('विशेष जल संरक्षण')),
    ).toBe(true);

    const beforeApprovals = getSarpanchMockDb().approvals.length;
    await portalService.performAction('panch', 'proposals', {
      actionType: 'CREATE_RECORD',
      titleHi: 'वार्ड 07 सामुदायिक नल मरम्मत प्रस्ताव',
      wardNumber: '07',
    });
    expect(getSarpanchMockDb().approvals.length).toBe(beforeApprovals + 1);
  });

  it('Workflow 5: GRS work allocation notifies Mate; Mate attendance submit notifies GRS; GRS return notifies Mate', async () => {
    await portalService.performAction('grs', 'allocation', {
      actionType: 'CREATE_RECORD',
      titleHi: 'वार्ड 10 स्टॉप डैम गाद सफाई कार्य',
      wardNumber: '10',
    });
    expect(
      getCrossRoleMockDb().notifications.some((n) => n.roleSlug === 'mate' && n.message.hi.includes('स्टॉप डैम')),
    ).toBe(true);

    await portalService.performAction('mate', 'attendance', {
      actionType: 'SUBMIT_ALL_ATTENDANCE',
    });
    expect(
      getCrossRoleMockDb().notifications.some((n) => n.roleSlug === 'grs' && n.title.en.includes('Muster #44')),
    ).toBe(true);

    await portalService.performAction('grs', 'attendance', {
      actionType: 'UPDATE_ATTENDANCE',
      attendanceId: 'att-01',
      nextStatusKey: 'RETURNED',
      note: 'हस्ताक्षर जांचें',
    });
    expect(getCrossRoleMockDb().attendanceEntries.find((a) => a.id === 'att-01')?.verificationStatus).toBe('RETURNED');
  });

  it('Workflow 6 & 7: Sachiv approves pending Business into Citizen localServices; Admin toggles log Audit entries', async () => {
    const beforeAudit = getCrossRoleMockDb().auditLogs.length;
    await portalService.performAction('sachiv', 'services', {
      actionType: 'UPDATE_RECORD',
      recordId: 'sc-srv-605',
      nextStatusKey: 'VERIFIED',
      nextStatusHi: 'सत्यापित व सक्रिय',
      nextStatusEn: 'Verified & Live',
      nextTone: 'completed',
      note: 'दुकान सत्यापन स्वीकृत',
    });

    const srv605 = getMockDb().services.find((s) => s.id === 'srv-605')!;
    expect(srv605.verificationStatus).toBe('VERIFIED');
    expect(srv605.isAvailable).toBe(true);

    await portalService.performAction('admin', 'roles', {
      actionType: 'TOGGLE_PERMISSION',
      targetRole: USER_ROLES.PANCH,
      permissionKey: 'notice:read',
      enabled: false,
    });
    expect(getCrossRoleMockDb().auditLogs.length).toBeGreaterThan(beforeAudit);
    const panchRow = getCrossRoleMockDb().adminPermissions.find((r) => r.role === USER_ROLES.PANCH)!;
    expect(panchRow.permissions['notice:read']).toBe(false);
  });
});
