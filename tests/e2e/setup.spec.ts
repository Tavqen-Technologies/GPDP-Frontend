import { expect, test } from '@playwright/test';

test('renders root Citizen Homepage in Hindi by default without redirecting', async ({ page }) => {
  await page.goto('/');

  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'hi');
  await expect(page.getByText(/शिकायत दर्ज करें/).first()).toBeVisible();
});

test('renders localized not-found page for unknown routes', async ({ page }) => {
  const response = await page.goto('/non-existent-phase-01-route');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { name: 'पृष्ठ नहीं मिला' })).toBeVisible();
});
