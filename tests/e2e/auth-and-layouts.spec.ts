import { expect, test } from '@playwright/test';

const VIEWPORTS = [
  { name: 'mobile-320', width: 320, height: 640 },
  { name: 'mobile-375', width: 375, height: 812 },
  { name: 'mobile-425', width: 425, height: 812 },
  { name: 'tablet-768', width: 768, height: 1024 },
  { name: 'laptop-1024', width: 1024, height: 768 },
  { name: 'desktop-1440', width: 1440, height: 900 },
  { name: 'wide-1920', width: 1920, height: 1080 },
] as const;

test.describe('Modules 05-08 — Accessibility, Layouts, Mock API & Auth E2E', () => {
  for (const vp of VIEWPORTS) {
    test(`renders /login and /design-system/layouts without horizontal overflow at ${vp.width}px`, async ({
      page,
    }, testInfo) => {
      const pageErrors: string[] = [];
      page.on('pageerror', (err) => pageErrors.push(err.message));

      await page.setViewportSize({ width: vp.width, height: vp.height });

      await page.goto('/login');
      await expect(page.getByText(/नागरिक लॉगिन|Citizen Login/i).first()).toBeVisible();

      const loginOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
      );
      expect(loginOverflow).toBe(false);

      if (vp.width === 1440 || vp.width === 375) {
        await page.screenshot({
          path: testInfo.outputPath(`login-${vp.name}.png`),
          fullPage: true,
        });
      }

      await page.goto('/design-system/layouts');
      await expect(page.getByText(/Development Layout Preview/i)).toBeVisible();

      const layoutsOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
      );
      expect(layoutsOverflow).toBe(false);

      if (vp.width === 1440 || vp.width === 375) {
        await page.screenshot({
          path: testInfo.outputPath(`layout-citizen-${vp.name}.png`),
          fullPage: true,
        });
      }

      expect(pageErrors).toEqual([]);
    });
  }

  test('completes Citizen OTP login via MSW browser worker and switches language/font scale', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/login');

    // Switch language to English and verify label change
    await page.getByRole('button', { name: 'English' }).click();
    await expect(page.getByText('Citizen Login')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Request OTP' })).toBeVisible();

    // Switch back to Hindi
    await page.getByRole('button', { name: 'हिंदी' }).click();
    await expect(page.getByText('नागरिक लॉगिन')).toBeVisible();
    await expect(page.getByRole('button', { name: 'ओटीपी प्राप्त करें' })).toBeVisible();

    // Citizen OTP login flow
    await page.getByPlaceholder('10 अंकों का मोबाइल नंबर दर्ज करें').fill('9876543210');
    await page.getByRole('button', { name: 'ओटीपी प्राप्त करें' }).click();

    const otpInputs = page.locator('input[autocomplete="one-time-code"]');
    await expect(otpInputs).toHaveCount(6);
    const digits = '123456'.split('');
    for (let i = 0; i < digits.length; i += 1) {
      await otpInputs.nth(i).fill(digits[i]!);
    }

    await page.getByRole('button', { name: 'सत्यापित करें और आगे बढ़ें' }).click();
    await page.waitForURL((url) => url.pathname === '/');
    await expect(page.getByText(/नमस्ते/i).first()).toBeVisible();

    // Test FontSizeControl अ+ scaling
    await page.getByRole('button', { name: /फ़ॉन्ट बड़ा करें/i }).click();
    const scale = await page.evaluate(() => document.documentElement.dataset.fontScale);
    expect(scale).toBe('lg');
  });

  test('verifies Official Invitation approved/pending flow and Admin sign-in route', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/invitation');

    await page.getByRole('button', { name: 'INV-SARPANCH-2026' }).click();
    await page.getByRole('button', { name: 'निमंत्रण सत्यापित करें' }).click();
    await expect(page.getByText('नियुक्ति सत्यापित')).toBeVisible();

    await page.getByRole('button', { name: 'डैशबोर्ड पर जाएं' }).click();
    await page.waitForURL('**/sarpanch');
    await expect(page.getByText(/सरपंच — ग्राम पंचायत किरनापुर/i)).toBeVisible();

    // Verify Admin login
    await page.goto('/admin-login');
    await page.getByPlaceholder('admin@tavqen.demo').fill('admin@tavqen.demo');
    await page.getByPlaceholder('••••••').fill('demo-pass-2026');
    await page.getByRole('button', { name: 'Admin Sign In' }).click();
    await page.waitForURL('**/admin');
    await expect(page.getByText(/Audit Logs|ऑडिट लॉग/i)).toBeVisible();
  });
});
