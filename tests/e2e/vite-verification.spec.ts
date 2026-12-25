import { expect, test } from '@playwright/test';

const ARTIFACT_DIR =
  'C:/Users/shubham uprade/.gemini/antigravity/brain/920d480d-4bcc-44c2-97f3-72878233bccc';

test.describe('Vite + React Router + Axios E2E Verification', () => {
  test('Guest Homepage loads cleanly with single dashboard API request and zero console errors', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    const failedApiCalls: string[] = [];
    const apiRequests: string[] = [];

    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });
    page.on('request', (req) => {
      if (req.url().includes('/api/v1/')) {
        apiRequests.push(`${req.method()} ${new URL(req.url()).pathname}`);
      }
    });
    page.on('response', (res) => {
      if (res.url().includes('/api/v1/') && res.status() >= 400) {
        failedApiCalls.push(`${res.status()} ${res.url()}`);
      }
    });

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/', { waitUntil: 'domcontentloaded' });

    await expect(page.locator('#main-content')).toBeVisible({ timeout: 15000 });
    await expect(
      page.getByRole('heading', { name: /ग्राम पंचायत उमरवाड़ा|Umarwada Gram Panchayat/i }),
    ).toBeVisible({ timeout: 15000 });
    await page.waitForTimeout(400);

    // Single homepage dashboard request without redundant duplicate calls
    const dashboardCalls = apiRequests.filter((r) => r.includes('/citizen/dashboard'));
    expect(dashboardCalls.length).toBe(1);
    expect(failedApiCalls).toEqual([]);
    expect(consoleErrors).toEqual([]);

    // Switch language cleanly without reload
    await page.getByRole('button', { name: 'English' }).click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(
      page.locator('#citizen-services').getByRole('link', { name: 'Register Complaint' }),
    ).toBeVisible({ timeout: 10000 });
    await page.getByRole('tab').first().click();
    await expect(
      page.getByRole('heading', { name: /Welcome to/i }),
    ).toBeVisible();

    await page.screenshot({
      path: `${ARTIFACT_DIR}/vite-home-desktop-1440.png`,
      fullPage: false,
    });

    // Responsive overflow check across 320px .. 1920px
    for (const width of [320, 375, 768, 1024, 1440, 1920]) {
      await page.setViewportSize({ width, height: 812 });
      const diag = await page.evaluate(() => {
        const overflow = document.documentElement.scrollWidth - window.innerWidth;
        if (overflow <= 2) return { overflow, culprits: [] as string[] };
        const culprits = Array.from(document.querySelectorAll('*'))
          .filter((el) => el.getBoundingClientRect().right > window.innerWidth + 2)
          .slice(0, 8)
          .map((el) => `${el.tagName}[${el.getAttribute('aria-label') || el.textContent?.trim().slice(0, 20) || ''}]:${Math.round(el.getBoundingClientRect().right)}`);
        return { overflow, culprits };
      });
      expect(diag.overflow, `Horizontal overflow at ${width}px: ${diag.culprits.join(', ')}`).toBeLessThanOrEqual(2);
    }

    await page.setViewportSize({ width: 375, height: 812 });
    await page.screenshot({
      path: `${ARTIFACT_DIR}/vite-home-mobile-375.png`,
      fullPage: false,
    });
  });

  test('Unified /login authenticates Sarpanch and protects routes on direct SPA reload', async ({
    page,
  }) => {
    const failedApiCalls: string[] = [];
    page.on('response', (res) => {
      if (res.url().includes('/api/v1/') && res.status() >= 400) {
        failedApiCalls.push(`${res.status()} ${res.url()}`);
      }
    });

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/login', { waitUntil: 'domcontentloaded' });

    await expect(page.getByRole('tab').first()).toBeVisible();
    expect(await page.getByRole('tab').count()).toBeGreaterThanOrEqual(2);
    await page.screenshot({
      path: `${ARTIFACT_DIR}/vite-login-desktop-1440.png`,
      fullPage: false,
    });

    // Switch to Official / Staff tab & login as Sarpanch (UMW001-SAR-001)
    const officialTab = page.getByRole('tab').nth(1);
    await officialTab.click();

    await page.getByLabel(/User ID|यूजर आईडी/i).fill('UMW001-SAR-001');
    await page.locator('input[type="password"]').fill('sarpunch@2026');
    await page.getByRole('button', { name: /Secure Login|सुरक्षित लॉगिन|लॉगिन करें/i }).click();

    await page.waitForURL('**/sarpanch/dashboard', { timeout: 15000 });
    await expect(page.locator('[data-portal="sarpanch"]')).toBeVisible({ timeout: 15000 });
    expect(failedApiCalls).toEqual([]);

    // Direct SPA reload preserves session & route cleanly
    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(page.locator('[data-portal="sarpanch"]')).toBeVisible({ timeout: 15000 });
    await page.screenshot({
      path: `${ARTIFACT_DIR}/vite-sarpanch-desktop-1440.png`,
      fullPage: false,
    });
  });

  test('Public citizen portal routes and protected role redirects work in Vite SPA', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1366, height: 768 });

    for (const publicRoute of ['/notices', '/schemes', '/projects', '/gram-sabha', '/transparency', '/services']) {
      await page.goto(publicRoute, { waitUntil: 'domcontentloaded' });
      await expect(page.locator('#main-content')).toBeVisible({ timeout: 15000 });
    }

    // Unauthenticated role dashboard routes redirect cleanly to /login
    await page.goto('/sachiv/dashboard', { waitUntil: 'domcontentloaded' });
    await page.waitForURL('**/login*', { timeout: 10000 });
  });
});
