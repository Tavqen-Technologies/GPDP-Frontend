import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { authService } from '@/features/auth';
import { complaintService } from '@/features/complaints';
import { dashboardService } from '@/features/dashboard';
import { gramSabhaService } from '@/features/gram-sabha';
import { localServicesService } from '@/features/local-services';
import { membersService } from '@/features/members';
import { noticeService } from '@/features/notices';
import { notificationService } from '@/features/notifications';
import { profileService } from '@/features/profile';
import { projectService } from '@/features/projects';
import { schemeService } from '@/features/schemes';
import {
  DEMO_EXPIRED_OTP,
  DEMO_PHONE_PRESETS,
  DEMO_VALID_OTP,
  resetMockDb,
} from '@/mocks/data/mock-db';

describe('Prompt 20 — Complete Citizen Portal Flow Integration (C01–C10)', () => {
  beforeEach(() => {
    resetMockDb();
  });

  afterEach(() => {
    resetMockDb();
  });

  it('verifies C01/C07 Citizen login, onboarding, profile update, and global search privacy', async () => {
    // 1. Existing citizen invalid/expired/valid OTP
    await authService.sendOtp({ mobile: DEMO_PHONE_PRESETS.EXISTING_CITIZEN });
    await expect(
      authService.verifyOtp({ mobile: DEMO_PHONE_PRESETS.EXISTING_CITIZEN, otp: '999999' }),
    ).rejects.toMatchObject({
      code: 'VALIDATION_ERROR',
      fieldErrors: { otp: ['auth.invalidOtpError'] },
    });

    await expect(
      authService.verifyOtp({
        mobile: DEMO_PHONE_PRESETS.EXISTING_CITIZEN,
        otp: DEMO_EXPIRED_OTP,
      }),
    ).rejects.toMatchObject({ messageKey: 'auth.otpExpiredError' });

    const loginRes = await authService.verifyOtp({
      mobile: DEMO_PHONE_PRESETS.EXISTING_CITIZEN,
      otp: DEMO_VALID_OTP,
    });
    expect(loginRes.data.isNewUser).toBe(false);

    // 2. New citizen onboarding -> complete-profile -> portal
    await authService.sendOtp({ mobile: DEMO_PHONE_PRESETS.NEW_CITIZEN });
    const newLogin = await authService.verifyOtp({
      mobile: DEMO_PHONE_PRESETS.NEW_CITIZEN,
      otp: DEMO_VALID_OTP,
    });
    expect(newLogin.data.isNewUser).toBe(true);

    const onboarded = await authService.completeProfile({
      fullName: 'नया नागरिक परीक्षण',
      wardNumber: '05',
      preferredLocale: 'hi',
    });
    expect(onboarded.data.user.isProfileComplete).toBe(true);

    // Reset back to citizen 001 and verify profile update & global search isolation
    resetMockDb();
    await profileService.updateProfile(
      { fullName: 'श्याम अद्यतन', wardNumber: '06', preferredLocale: 'hi' },
      'usr-demo-citizen-001',
    );
    const dash = await dashboardService.getDashboard('usr-demo-citizen-001');
    expect(dash.data.village.population).toBe(4250);
    expect(dash.data.keyRepresentatives.length).toBeGreaterThanOrEqual(3);

    // Search for citizen-002's complaint ticket ("CMP-2026-00103") as citizen-001 -> MUST NOT expose
    const crossSearch = await dashboardService.searchPortal(
      'CMP-2026-00103',
      'usr-demo-citizen-001',
    );
    expect(crossSearch.data.complaints).toHaveLength(0);
  });

  it('verifies C04 Complaint registration, receipt, tracking, reply, close, reopen & isolation', async () => {
    const created = await complaintService.create(
      {
        category: 'ROADS',
        wardNumber: '04',
        title: 'बाजार रोड गड्ढा मरम्मत',
        description: 'मुख्य बाजार मोड़ पर बड़ा गड्ढा है जिससे आवागमन कठिन है।',
        locality: 'बाजार चौक',
      },
      'usr-demo-citizen-001',
    );
    expect(created.data.ticketNumber).toMatch(/^CMP-2026-\d{5}$/);

    const myList = await complaintService.list({ page: 1, limit: 10 }, 'usr-demo-citizen-001');
    expect(myList.data.items.some((item) => item.id === created.data.id)).toBe(true);

    // Citizen reply
    await complaintService.addReply(
      created.data.id,
      'कृपया शीघ्र निरीक्षण करें।',
      'usr-demo-citizen-001',
    );

    // Close & Reopen
    const closed = await complaintService.close(created.data.id, 'usr-demo-citizen-001');
    expect(closed.data.status).toBe('CLOSED');

    const reopened = await complaintService.reopen(
      created.data.id,
      'मरम्मत कार्य अधूरा है।',
      'usr-demo-citizen-001',
    );
    expect(reopened.data.status).toBe('REOPENED');

    // Ownership isolation check
    await expect(
      complaintService.getDetail('cmp-103', 'usr-demo-citizen-001'),
    ).rejects.toMatchObject({ statusCode: 403 });
  });

  it('verifies C02 Notices, C08 Schemes, C03 Gram Sabha, Members, C09 Notifications, C05 Projects & C06 Local Services', async () => {
    // Notices save/filter
    const noticesRes = await noticeService.list({ category: 'GRAM_SABHA' }, 'usr-demo-citizen-001');
    expect(noticesRes.data.items.length).toBeGreaterThanOrEqual(1);
    const toggled = await noticeService.toggleSave('not-202', 'usr-demo-citizen-001');
    expect(toggled.data.isSavedByCitizen).toBe(true);

    // Schemes filter
    const schemesRes = await schemeService.list({ category: 'FARMER' });
    expect(schemesRes.data.items).toHaveLength(1);
    const schemeDetail = await schemeService.getDetail(schemesRes.data.items[0]!.id);
    expect(schemeDetail.data.isDemoEntry).toBe(true);

    // Gram Sabha + suggestion + decisions
    const meetingsRes = await gramSabhaService.list({ status: 'COMPLETED' });
    expect(meetingsRes.data.items.length).toBeGreaterThanOrEqual(1);
    const sug = await gramSabhaService.submitSuggestion(
      'mtg-401',
      { topic: 'पुस्तकालय', wardNumber: '04', suggestion: 'पंचायत में वाचनालय बनाया जाए।' },
      'usr-demo-citizen-001',
    );
    expect(sug.data.referenceId).toMatch(/^GS-SUG-2026-/);

    // Members
    const membersRes = await membersService.list({ search: 'सरपंच' });
    expect(membersRes.data.items.length).toBeGreaterThanOrEqual(1);

    // Notifications count decrement
    const notifBefore = await notificationService.list({}, 'usr-demo-citizen-001');
    expect(notifBefore.data.unreadCount).toBeGreaterThan(0);
    await notificationService.markAllRead('usr-demo-citizen-001');
    const notifAfter = await notificationService.list({}, 'usr-demo-citizen-001');
    expect(notifAfter.data.unreadCount).toBe(0);

    // Projects financial consistency
    const projRes = await projectService.list({ status: 'ONGOING' });
    const proj = projRes.data.items[0]!;
    expect(proj.budgetInr - proj.spentInr).toBe(155000);

    // Local Services electrician search
    const elecRes = await localServicesService.list({ search: 'इलेक्ट्रिकल' });
    expect(elecRes.data.items.length).toBe(1);
    expect(elecRes.data.items[0]?.category).toBe('ELECTRICIAN');
  });
});
