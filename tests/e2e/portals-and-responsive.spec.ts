import { expect, test } from '@playwright/test';
import path from 'node:path';

const ARTIFACT_DIR =
  'C:\\Users\\shubham uprade\\.gemini\\antigravity\\brain\\920d480d-4bcc-44c2-97f3-72878233bccc';

const REQUIRED_VIEWPORTS = [
  320, 360, 375, 390, 425, 768, 1024, 1280, 1366, 1440, 1536, 1920,
] as const;

const OFFICIAL_PORTALS_MATRIX: Array<{
  roleSlug: string;
  demoIndex: number;
  dashboardUrl: string;
  moduleRoutes: string[];
}> = [
  {
    roleSlug: 'sarpanch',
    demoIndex: 1,
    dashboardUrl: '/sarpanch/dashboard',
    moduleRoutes: [
      '/sarpanch/approvals',
      '/sarpanch/complaints',
      '/sarpanch/notices',
      '/sarpanch/gram-sabha',
      '/sarpanch/projects',
      '/sarpanch/budget',
      '/sarpanch/wards',
      '/sarpanch/reports',
      '/sarpanch/notifications',
      '/sarpanch/profile',
    ],
  },
  {
    roleSlug: 'sachiv',
    demoIndex: 2,
    dashboardUrl: '/sachiv/dashboard',
    moduleRoutes: [
      '/sachiv/notices',
      '/sachiv/gram-sabha',
      '/sachiv/complaints',
      '/sachiv/citizens',
      '/sachiv/projects',
      '/sachiv/schemes',
      '/sachiv/services',
      '/sachiv/reports',
      '/sachiv/notifications',
      '/sachiv/profile',
    ],
  },
  {
    roleSlug: 'up-sarpanch',
    demoIndex: 3,
    dashboardUrl: '/up-sarpanch/dashboard',
    moduleRoutes: [
      '/up-sarpanch/tasks',
      '/up-sarpanch/visits',
      '/up-sarpanch/ward-issues',
      '/up-sarpanch/gram-sabha',
      '/up-sarpanch/documents',
      '/up-sarpanch/follow-ups',
      '/up-sarpanch/notifications',
      '/up-sarpanch/reports',
      '/up-sarpanch/profile',
    ],
  },
  {
    roleSlug: 'sahayak-sachiv',
    demoIndex: 4,
    dashboardUrl: '/sahayak-sachiv/dashboard',
    moduleRoutes: [
      '/sahayak-sachiv/data-entry',
      '/sahayak-sachiv/applications',
      '/sahayak-sachiv/documents',
      '/sahayak-sachiv/notices',
      '/sahayak-sachiv/meetings',
      '/sahayak-sachiv/projects',
      '/sahayak-sachiv/revisions',
      '/sahayak-sachiv/summary',
      '/sahayak-sachiv/notifications',
      '/sahayak-sachiv/profile',
    ],
  },
  {
    roleSlug: 'panch',
    demoIndex: 5,
    dashboardUrl: '/panch/dashboard',
    moduleRoutes: [
      '/panch/ward',
      '/panch/complaints',
      '/panch/proposals',
      '/panch/gram-sabha',
      '/panch/projects',
      '/panch/notices',
      '/panch/tasks',
      '/panch/follow-ups',
      '/panch/notifications',
      '/panch/profile',
    ],
  },
  {
    roleSlug: 'kotwar',
    demoIndex: 6,
    dashboardUrl: '/kotwar/dashboard',
    moduleRoutes: [
      '/kotwar/assignments',
      '/kotwar/deliveries',
      '/kotwar/announcements',
      '/kotwar/reminders',
      '/kotwar/routes',
      '/kotwar/evidence',
      '/kotwar/missed-visits',
      '/kotwar/reports',
      '/kotwar/notifications',
      '/kotwar/profile',
    ],
  },
  {
    roleSlug: 'mate',
    demoIndex: 7,
    dashboardUrl: '/mate/dashboard',
    moduleRoutes: [
      '/mate/assignments',
      '/mate/workers',
      '/mate/attendance',
      '/mate/progress',
      '/mate/evidence',
      '/mate/issues',
      '/mate/corrections',
      '/mate/summary',
      '/mate/notifications',
      '/mate/profile',
    ],
  },
  {
    roleSlug: 'grs',
    demoIndex: 8,
    dashboardUrl: '/grs/dashboard',
    moduleRoutes: [
      '/grs/requests',
      '/grs/workers',
      '/grs/allocation',
      '/grs/attendance',
      '/grs/progress',
      '/grs/issues',
      '/grs/corrections',
      '/grs/reports',
      '/grs/notifications',
      '/grs/profile',
    ],
  },
  {
    roleSlug: 'business',
    demoIndex: 9,
    dashboardUrl: '/business/dashboard',
    moduleRoutes: [
      '/business/register',
      '/business/listings',
      '/business/hours',
      '/business/verification',
      '/business/public-profile',
      '/business/updates',
      '/business/availability',
      '/business/notifications',
      '/business/profile',
    ],
  },
  {
    roleSlug: 'admin',
    demoIndex: 10,
    dashboardUrl: '/admin/dashboard',
    moduleRoutes: [
      '/admin/users',
      '/admin/roles',
      '/admin/villages',
      '/admin/modules',
      '/admin/notifications',
      '/admin/support',
      '/admin/audit-logs',
      '/admin/access-review',
      '/admin/profile',
    ],
  },
];

test.describe('All 11 Portals E2E, /demo Switcher, & Responsive Matrix', () => {
  test('verifies all 10 official/admin dashboards and modules load with zero 404s or infinite skeletons', async ({
    page,
  }) => {
    test.setTimeout(180_000);
    const apiFailures: string[] = [];
    const pageErrors: string[] = [];

    page.on('pageerror', (err) => pageErrors.push(err.message));
    page.on('response', (res) => {
      if (res.url().includes('/api/v1/') && res.status() >= 400) {
        apiFailures.push(`${res.status()} ${res.url()}`);
      }
    });

    await page.setViewportSize({ width: 1440, height: 900 });

    // Verify Citizen Homepage hero, announcement ticker, & Hindi <-> English switching
    await page.goto('/');
    await expect(page.locator('#main-content')).toBeVisible();
    await expect(page.getByText('आपका गाँव। आपकी सेवाएं। एक मंच।')).toBeVisible();
    await expect(page.getByRole('button', { name: 'रोकें' }).first()).toBeVisible();
    await page.getByRole('button', { name: 'रोकें' }).first().click();
    await expect(page.getByRole('button', { name: 'शुरू करें' }).first()).toBeVisible();

    await page.waitForTimeout(400);
    await page.screenshot({
      path: path.join(ARTIFACT_DIR, 'citizen-home-desktop-1440.png'),
      fullPage: false,
    });

    // Switch to English and verify dynamic bilingual hero + announcement label
    await page.getByRole('button', { name: 'English' }).first().click();
    await expect(page.getByText('Your Village. Your Services. One Platform.')).toBeVisible();
    await expect(page.getByText('Important Announcement').first()).toBeVisible();
    await page.getByRole('button', { name: 'हिंदी' }).first().click();
    await expect(page.getByText('आपका गाँव। आपकी सेवाएं। एक मंच।')).toBeVisible();

    for (const portal of OFFICIAL_PORTALS_MATRIX) {
      await page.goto('/demo');
      await page.getByRole('button', { name: /त्वरित प्रवेश|Quick Login/i }).nth(portal.demoIndex).click();
      await page.waitForURL(`**${portal.dashboardUrl}`);

      // Wait until real dashboard content renders (skeleton disappears and main has headings/numbers)
      await expect(page.locator('#main-content h1, #main-content [role="heading"]').first()).toBeVisible({
        timeout: 15_000,
      });

      if (
        portal.roleSlug === 'sarpanch' ||
        portal.roleSlug === 'sachiv' ||
        portal.roleSlug === 'business' ||
        portal.roleSlug === 'admin'
      ) {
        await page.screenshot({
          path: path.join(ARTIFACT_DIR, `${portal.roleSlug}-dashboard-desktop-1440.png`),
          fullPage: false,
        });
      }

      // Click every sidebar module link (preserves in-memory Zustand session across SPA routes)
      for (const route of portal.moduleRoutes) {
        const navLink = page.locator(`a[href="${route}"]`).first();
        await expect(navLink).toBeVisible({ timeout: 10_000 });
        await navLink.click();
        await page.waitForURL(`**${route}`);
        await expect(page.locator('#main-content h1, #main-content [role="heading"]').first()).toBeVisible({
          timeout: 15_000,
        });
      }
    }

    expect(apiFailures, `Unexpected 4xx/5xx API responses: ${apiFailures.join(', ')}`).toEqual([]);
    expect(pageErrors, `Unexpected runtime errors: ${pageErrors.join(', ')}`).toEqual([]);
  });

  test('verifies zero horizontal overflow across all 12 required viewports and captures mobile screenshots', async ({
    page,
  }) => {
    test.setTimeout(90_000);
    for (const width of REQUIRED_VIEWPORTS) {
      await page.setViewportSize({ width, height: 820 });
      await page.goto('/');
      const homeOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(homeOverflow, `Overflow at width ${width}px on /`).toBeLessThanOrEqual(2);
    }

    // Mobile screenshots (375x812) for Citizen Home & Sachiv Dashboard
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');
    await page.waitForTimeout(500);
    await page.screenshot({
      path: path.join(ARTIFACT_DIR, 'citizen-home-mobile-375.png'),
      fullPage: false,
    });

    await page.goto('/demo');
    await page.getByRole('button', { name: /त्वरित प्रवेश|Quick Login/i }).nth(2).click();
    await page.waitForURL('**/sachiv/dashboard');
    await expect(page.locator('#main-content h1, #main-content [role="heading"]').first()).toBeVisible({
      timeout: 15_000,
    });
    const sachivOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(sachivOverflow).toBeLessThanOrEqual(2);
    await page.screenshot({
      path: path.join(ARTIFACT_DIR, 'sachiv-dashboard-mobile-375.png'),
      fullPage: false,
    });
  });
});
