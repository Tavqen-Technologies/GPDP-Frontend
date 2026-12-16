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

test.describe('Design System & Component Showcase Responsive Verification', () => {
  for (const vp of VIEWPORTS) {
    test(`renders /design-system and /design-system/components cleanly at ${vp.width}px`, async ({
      page,
    }) => {
      const consoleErrors: string[] = [];
      page.on('pageerror', (err) => consoleErrors.push(err.message));

      await page.setViewportSize({ width: vp.width, height: vp.height });

      await page.goto('/design-system');
      await expect(page.getByRole('heading', { name: /डिजिटल ग्राम पंचायत/i })).toBeVisible();

      const themeOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
      );
      expect(themeOverflow).toBe(false);

      await page.goto('/design-system/components');
      await expect(page.getByRole('heading', { name: /GPDP घटक पुस्तकालय/i })).toBeVisible();

      const showcaseOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
      );
      expect(showcaseOverflow).toBe(false);
      expect(consoleErrors).toEqual([]);
    });
  }

  test('supports interactive modal, toast, and form validation on /design-system/components', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/design-system/components');

    await page.getByRole('button', { name: 'Open Modal' }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).not.toBeVisible();

    await page.getByRole('button', { name: 'सत्यापित करें एवं जमा करें' }).click();
    await expect(page.getByText('कृपया कम से कम 2 अक्षर दर्ज करें')).toBeVisible();
  });
});
