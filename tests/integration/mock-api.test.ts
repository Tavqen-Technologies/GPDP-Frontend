import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { DEMO_VALID_OTP, getMockDb, resetMockDb } from '@/mocks/data/mock-db';
import { apiGet, apiPatch, apiPost } from '@/services/api';
import { API_ENDPOINTS } from '@/services/api/endpoints';
import type { PaginatedResponse } from '@/services/api/types';
import type {
  Complaint,
  DevelopmentProject,
  GramSabhaMeeting,
  LocalService,
  MockUser,
  Notice,
  Notification,
  PanchayatMember,
  Scheme,
  Village,
  Ward,
} from '@/types';

describe('Module 07 — Full MSW Mock API Architecture', () => {
  beforeEach(() => {
    resetMockDb();
  });

  afterEach(() => {
    resetMockDb();
  });

  it('serves Umarwada Gram Panchayat (Balaghat, MP) data across village, members, notices, schemes, meetings, projects, and services', async () => {
    const villageRes = await apiGet<{ village: Village; wards: Ward[] }>(
      API_ENDPOINTS.CITIZEN.VILLAGE,
    );
    expect(villageRes.data.village.name.en).toBe('Umarwada Gram Panchayat');
    expect(villageRes.data.village.district.en).toBe('Balaghat');
    expect(villageRes.data.village.totalWards).toBe(15);
    expect(villageRes.data.village.population).toBe(4250);
    expect(villageRes.data.village.families).toBe(840);
    expect(villageRes.data.wards).toHaveLength(15);

    const members = await apiGet<PaginatedResponse<PanchayatMember>>(API_ENDPOINTS.CITIZEN.MEMBERS);
    expect(members.data.items.length).toBeGreaterThanOrEqual(4);

    const notices = await apiGet<PaginatedResponse<Notice>>(API_ENDPOINTS.NOTICES.LIST, {
      params: { search: 'ग्राम सभा' },
    });
    expect(notices.data.items.length).toBe(1);

    const schemes = await apiGet<PaginatedResponse<Scheme>>(API_ENDPOINTS.SCHEMES.LIST, {
      params: { category: 'HOUSING' },
    });
    expect(schemes.data.items).toHaveLength(1);

    const meetings = await apiGet<PaginatedResponse<GramSabhaMeeting>>(API_ENDPOINTS.MEETINGS.LIST);
    expect(meetings.data.items.length).toBeGreaterThanOrEqual(2);

    const suggestionRes = await apiPost(API_ENDPOINTS.MEETINGS.SUGGESTIONS('mtg-401'), {
      topic: 'पेयजल व्यवस्था',
      suggestion: 'नया जल टैंक निर्माण प्रस्ताव',
    });
    expect(suggestionRes.success).toBe(true);

    const projects = await apiGet<PaginatedResponse<DevelopmentProject>>(
      API_ENDPOINTS.PROJECTS.LIST,
      {
        params: { sortBy: 'progress', sortOrder: 'desc' },
      },
    );
    expect(projects.data.items[0]?.progressPercent).toBe(100);

    const services = await apiGet<PaginatedResponse<LocalService>>(API_ENDPOINTS.SERVICES.LIST);
    expect(services.data.items.length).toBeGreaterThanOrEqual(2);
  });

  it('creates complaints statefully, enforces citizen identity isolation, and updates notification count', async () => {
    const beforeList = await apiGet<PaginatedResponse<Complaint>>(API_ENDPOINTS.COMPLAINTS.LIST);
    const initialCount = beforeList.data.pagination.totalItems;

    const created = await apiPost<Complaint>(API_ENDPOINTS.COMPLAINTS.CREATE, {
      title: 'तालाब मार्ग स्ट्रीट लाइट मरम्मत',
      description: 'वार्ड 04 तालाब के पास लाइट बंद है।',
      category: 'ELECTRICITY',
      wardNumber: '04',
    });
    expect(created.data.status).toBe('SUBMITTED');

    const afterList = await apiGet<PaginatedResponse<Complaint>>(API_ENDPOINTS.COMPLAINTS.LIST);
    expect(afterList.data.pagination.totalItems).toBe(initialCount + 1);
    expect(afterList.data.items[0]?.id).toBe(created.data.id);

    // Reply, reopen, and close
    await apiPost(API_ENDPOINTS.COMPLAINTS.REPLIES(created.data.id), {
      message: 'निरीक्षण किया जा रहा है।',
    });
    const reopened = await apiPost<Complaint>(API_ENDPOINTS.COMPLAINTS.REOPEN(created.data.id), {
      reason: 'कार्य पूर्ण रूप से ठीक नहीं हुआ है',
    });
    expect(reopened.data.status).toBe('REOPENED');
    const closed = await apiPost<Complaint>(API_ENDPOINTS.COMPLAINTS.CLOSE(created.data.id));
    expect(closed.data.status).toBe('CLOSED');

    // Citizen 001 cannot view Citizen 002's complaint (403 Forbidden)
    await expect(apiGet(API_ENDPOINTS.COMPLAINTS.DETAIL('cmp-103'))).rejects.toMatchObject({
      code: 'FORBIDDEN',
      statusCode: 403,
    });

    // Identity switch via header returns Citizen 002's own records
    const citizen2List = await apiGet<PaginatedResponse<Complaint>>(API_ENDPOINTS.COMPLAINTS.LIST, {
      headers: { 'x-mock-user-id': 'usr-demo-citizen-002' },
    });
    expect(citizen2List.data.items.every((c) => c.citizenId === 'usr-demo-citizen-002')).toBe(true);

    // Notification count decreases on read
    const notifBefore = await apiGet<PaginatedResponse<Notification> & { unreadCount: number }>(
      API_ENDPOINTS.NOTIFICATIONS.LIST,
    );
    const firstUnread = notifBefore.data.items.find((n) => !n.isRead)!;
    const afterRead = await apiPatch<{ unreadCount: number }>(
      API_ENDPOINTS.NOTIFICATIONS.READ(firstUnread.id),
    );
    expect(afterRead.data.unreadCount).toBe(notifBefore.data.unreadCount - 1);

    const readAll = await apiPatch<{ unreadCount: number }>(API_ENDPOINTS.NOTIFICATIONS.READ_ALL);
    expect(readAll.data.unreadCount).toBe(0);
  });

  it('synchronizes profile updates and auth session state cleanly', async () => {
    await apiPost(API_ENDPOINTS.AUTH.SEND_OTP, { mobile: '9876543210' });
    await apiPost(API_ENDPOINTS.AUTH.VERIFY_OTP, {
      mobile: '9876543210',
      otp: DEMO_VALID_OTP,
    });

    await apiPatch<MockUser>(API_ENDPOINTS.PROFILE.UPDATE, {
      fullName: 'रामेश्वर प्रसाद अद्यतन',
      wardNumber: '06',
    });

    const meRes = await apiGet<{ user: MockUser }>(API_ENDPOINTS.AUTH.ME);
    expect(meRes.data.user.fullName).toBe('रामेश्वर प्रसाद अद्यतन');
    expect(meRes.data.user.wardNumber).toBe('06');

    await apiPost(API_ENDPOINTS.AUTH.LOGOUT);
    expect(getMockDb().activeUserId).toBeNull();
    await expect(apiGet(API_ENDPOINTS.AUTH.ME)).rejects.toMatchObject({
      code: 'UNAUTHORIZED',
      statusCode: 401,
    });
  });

  it('supports empty, forbidden, not-found, validation-error, and network-error simulations', async () => {
    const emptyNotices = await apiGet<PaginatedResponse<Notice>>(API_ENDPOINTS.NOTICES.LIST, {
      params: { mode: 'empty' },
    });
    expect(emptyNotices.data.items).toEqual([]);

    await expect(
      apiGet(API_ENDPOINTS.SCHEMES.LIST, { params: { mode: 'forbidden' } }),
    ).rejects.toMatchObject({ code: 'FORBIDDEN', statusCode: 403 });

    await expect(apiGet(API_ENDPOINTS.NOTICES.DETAIL('missing-id'))).rejects.toMatchObject({
      code: 'NOT_FOUND',
      statusCode: 404,
    });

    await expect(
      apiPost(API_ENDPOINTS.COMPLAINTS.CREATE, { title: 'a', description: 'b' }),
    ).rejects.toMatchObject({ code: 'VALIDATION_ERROR', statusCode: 422 });

    await expect(
      apiGet(API_ENDPOINTS.PROJECTS.LIST, { params: { mode: 'network-error' } }),
    ).rejects.toMatchObject({ code: 'NETWORK_ERROR' });
  });
});
