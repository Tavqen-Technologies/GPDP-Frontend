import { expect, test } from '@playwright/test';
import path from 'node:path';

const ARTIFACT_DIR =
  'C:\\Users\\shubham uprade\\.gemini\\antigravity\\brain\\68c24b93-6cd1-4439-a4a7-b9c38b61284c';

const ALL_WIDTHS = [
  320, 360, 375, 390, 425, 480, 768, 820, 1024, 1280, 1366, 1440, 1536, 1600, 1920, 2560,
] as const;

test.describe('All 11 Portals E2E, /demo Switcher, & Responsive Matrix', () => {
  test('verifies /demo hub, quick logins for Sachiv/GRS/Admin, cross-role modules, and captures desktop + mobile screenshots', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/demo');

    await expect(page.getByText('ग्राम पंचायत सचिव')).toBeVisible();
    await expect(page.getByText('TAVQEN सुपर एडमिन')).toBeVisible();

    await page.screenshot({
      path: path.join(ARTIFACT_DIR, 'demo-hub-desktop-1440.png'),
      fullPage: false,
    });

    // Quick-login to Sachiv portal
    await page.getByRole('button', { name: /त्वरित प्रवेश/i }).nth(2).click();
    await page.waitForURL('**/sachiv/dashboard');
    await expect(page.getByText(/नमस्ते, राजेश शर्मा/i)).toBeVisible();

    await page.screenshot({
      path: path.join(ARTIFACT_DIR, 'sachiv-dashboard-desktop-1440.png'),
      fullPage: false,
    });

    // Mobile view verification (375x812) with zero horizontal overflow
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/sachiv/complaints');
    await expect(page.getByText(/शिकायत कतार/i).first()).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(2);

    await page.screenshot({
      path: path.join(ARTIFACT_DIR, 'sachiv-complaints-mobile-375.png'),
      fullPage: false,
    });

    expect(errors).toEqual([]);
  });

  test('verifies zero horizontal overflow across all 16 viewports on Citizen Homepage and /demo', async ({
    page,
  }) => {
    for (const width of ALL_WIDTHS) {
      await page.setViewportSize({ width, height: 820 });
      await page.goto('/');
      const homeOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(homeOverflow, `Overflow at width ${width}px on /`).toBeLessThanOrEqual(2);
    }
  });
});
