import { expect, test } from '@playwright/test';

test('renders Phase 01 setup verification page in Hindi by default', async ({ page }) => {
  await page.goto('/');

  await expect(page.locator('html')).toHaveAttribute('lang', 'hi');
  await expect(
    page.getByRole('heading', { name: 'ग्राम पंचायत डिजिटल प्लेटफ़ॉर्म (GPDP)' }),
  ).toBeVisible();
});

test('renders localized not-found page for unknown routes', async ({ page }) => {
  const response = await page.goto('/non-existent-phase-01-route');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { name: 'पृष्ठ नहीं मिला' })).toBeVisible();
});
