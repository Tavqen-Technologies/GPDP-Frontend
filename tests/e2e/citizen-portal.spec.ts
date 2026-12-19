import { expect, test } from '@playwright/test';
import path from 'node:path';

const VIEWPORTS = [
  { name: 'mobile-320', width: 320, height: 640 },
  { name: 'mobile-360', width: 360, height: 740 },
  { name: 'mobile-375', width: 375, height: 812 },
  { name: 'mobile-390', width: 390, height: 844 },
  { name: 'mobile-425', width: 425, height: 812 },
  { name: 'tablet-768', width: 768, height: 1024 },
  { name: 'laptop-1024', width: 1024, height: 768 },
  { name: 'laptop-1280', width: 1280, height: 800 },
  { name: 'laptop-1366', width: 1366, height: 768 },
  { name: 'desktop-1440', width: 1440, height: 900 },
  { name: 'desktop-1536', width: 1536, height: 864 },
  { name: 'wide-1920', width: 1920, height: 1080 },
] as const;

const ARTIFACT_DIR =
  'C:\\Users\\shubham uprade\\.gemini\\antigravity\\brain\\920d480d-4bcc-44c2-97f3-72878233bccc';

test.describe('Phase 02 Citizen Portal — Clean Root Routes & Responsive Verification', () => {
  test('renders Citizen Homepage directly at / when logged out, supports protected redirect return-to, and legacy /citizen/* redirects', async ({
    page,
  }, testInfo) => {
    const pageErrors: string[] = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');

    // Public Citizen Homepage renders directly at / (no redirect to /login or /citizen)
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByText('4,250')).toBeVisible();
    await expect(page.getByText('शिकायत दर्ज करें').first()).toBeVisible();
    await expect(page.getByRole('link', { name: 'लॉगिन करें' }).first()).toBeVisible();

    await page.screenshot({
      path: path.join(ARTIFACT_DIR, 'homepage-public-desktop-1440.png'),
      fullPage: true,
    });

    // Public routes load cleanly without auth
    await page.goto('/notices');
    await expect(page.getByText(/विशेष ग्राम सभा/i).first()).toBeVisible();

    // Protected route /complaints/new redirects to /login?redirect=%2Fcomplaints%2Fnew and returns after OTP login
    await page.goto('/complaints/new');
    await page.waitForURL('**/login?redirect=%2Fcomplaints%2Fnew');

    await page.getByPlaceholder('10 अंकों का मोबाइल नंबर दर्ज करें').fill('9876543210');
    await page.getByRole('button', { name: 'ओटीपी प्राप्त करें' }).click();

    const otpInputs = page.locator('input[autocomplete="one-time-code"]');
    await expect(otpInputs).toHaveCount(6);
    for (let i = 0; i < 6; i += 1) {
      await otpInputs.nth(i).fill('123456'[i]!);
    }
    await page.getByRole('button', { name: 'सत्यापित करें और आगे बढ़ें' }).click();
    await page.waitForURL('**/complaints/new');

    // Verify legacy /citizen/* URLs redirect preserving dynamic ID and query string
    await page.goto('/citizen/complaints/cmp-2026-00101?tab=timeline');
    await page.waitForURL('**/complaints/cmp-2026-00101?tab=timeline');
    await page.goto('/citizen');
    await page.waitForURL((url) => url.pathname === '/');

    await expect(page.getByText(/नमस्ते श्याम प्रसाद/i)).toBeVisible();
    await page.screenshot({
      path: path.join(ARTIFACT_DIR, 'homepage-logged-in-desktop-1440.png'),
      fullPage: true,
    });
    await page.screenshot({
      path: testInfo.outputPath('citizen-homepage-desktop-1440.png'),
      fullPage: true,
    });

    expect(pageErrors).toEqual([]);
  });

  test('walks through complete Citizen journey from /complaints/new through all modules to logout', async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/login');

    // Quick dev demo login -> /
    await page.getByRole('button', { name: /9876543210/i }).click();
    await page.waitForURL((url) => url.pathname === '/');
    await expect(page.getByText(/नमस्ते श्याम प्रसाद/i)).toBeVisible();

    // Complaint registration -> Receipt -> Tracking
    await page.goto('/complaints/new');
    await expect(page.getByText('2. स्थान और विवरण *')).toBeVisible();
    const complaintNewOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(complaintNewOverflow).toBe(false);
    await page.screenshot({
      path: path.join(ARTIFACT_DIR, 'complaint-new-desktop-1440.png'),
      fullPage: true,
    });
    await page.getByPlaceholder(/उदा. वार्ड 04 हैंडपंप/i).fill('वार्ड 04 लाइट समस्या');
    await page.getByPlaceholder(/समस्या, स्थान/i).fill('बाजार मार्ग के पास लाइट बंद है, कृपया जांच करें।');
    await page.getByRole('button', { name: 'शिकायत जमा करें' }).click();
    await page.waitForURL('**/complaints/*/receipt');
    await expect(page.getByText(/CMP-2026-/i).first()).toBeVisible();
    await page.getByRole('link', { name: 'शिकायत ट्रैक करें' }).click();
    await page.waitForURL('**/complaints/*');

    // Public and protected routes
    await page.goto('/notices');
    await expect(page.getByText(/विशेष ग्राम सभा/i).first()).toBeVisible();

    await page.goto('/schemes');
    await expect(page.getByText(/किसान सम्मान/i).first()).toBeVisible();

    await page.goto('/gram-sabha');
    await expect(page.getByText(/त्रैमासिक ग्राम सभा/i).first()).toBeVisible();

    await page.goto('/members');
    await expect(page.getByText(/कमला देवी उइके/i).first()).toBeVisible();

    await page.goto('/notifications');
    await expect(page.getByText(/सूचना केंद्र/i).first()).toBeVisible();

    await page.goto('/projects');
    await expect(page.getByText(/वार्ड 04 सीसी रोड/i).first()).toBeVisible();

    await page.goto('/local-services');
    await expect(page.getByText(/रवि इलेक्ट्रिकल/i).first()).toBeVisible();

    await page.goto('/village-profile');
    await expect(page.getByText('4,250')).toBeVisible();

    await page.goto('/profile/edit');
    const nameInput = page.getByLabel(/पूरा नाम/i);
    await nameInput.fill('श्याम अद्यतन डेमो');
    await page.getByRole('button', { name: 'सहेजें' }).click();
    await page.waitForURL('**/profile');

    // Language switch persistence across refresh
    await page.getByRole('button', { name: 'English' }).click();
    await expect(page.getByText(/My Profile/i).first()).toBeVisible();
    await page.reload();
    await expect(page.getByText(/My Profile/i).first()).toBeVisible();

    // Logout -> redirects cleanly to /
    await page.goto('/preferences');
    await page.getByRole('button', { name: 'Logout' }).click();
    await page.getByRole('button', { name: 'Logout' }).last().click();
    await page.waitForURL((url) => url.pathname === '/');

    expect(pageErrors).toEqual([]);
  });

  for (const vp of VIEWPORTS) {
    test(`checks responsive layout without horizontal overflow on / at ${vp.width}px`, async ({
      page,
    }, testInfo) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto('/');
      await expect(page.getByText('4,250')).toBeVisible();
      const heroImage = page.getByRole('img', { name: /छन्नाराम ग्राम पंचायत कार्यालय/ });
      await expect(heroImage).toBeVisible();
      await expect
        .poll(() => heroImage.evaluate((image) => (image as HTMLImageElement).naturalWidth))
        .toBeGreaterThan(0);

      const footer = page.getByTestId('citizen-footer');
      await expect(footer).toBeVisible();
      await expect(footer.getByRole('link', { name: 'TAVQEN Technologies' })).toHaveAttribute(
        'href',
        'https://tavqentechnologies.com/',
      );
      await expect(footer.getByTestId('footer-scroll-top')).toBeVisible();

      const hasOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
      );
      expect(hasOverflow).toBe(false);

      if (vp.width >= 1024) {
        // Scale font size up to maximum (अ+) and confirm desktop menu & controls stay single-line
        const increaseBtn = page.getByRole('button', { name: /फ़ॉन्ट बड़ा करें|Increase font/i });
        if (await increaseBtn.isEnabled()) {
          await increaseBtn.click();
        }
        if (await increaseBtn.isEnabled()) {
          await increaseBtn.click();
        }

        const headerSingleRow = await page.evaluate(() => {
          const navLinks = Array.from(document.querySelectorAll('header nav a'));
          if (navLinks.length === 0) return false;
          const firstTop = Math.round(navLinks[0]!.getBoundingClientRect().top);
          const allSameRow = navLinks.every(
            (el) =>
              Math.abs(Math.round(el.getBoundingClientRect().top) - firstTop) <= 4 &&
              el.getBoundingClientRect().height <= 48,
          );
          const headerEl = document.querySelector('header');
          const headerHeightOk = headerEl ? headerEl.getBoundingClientRect().height <= 160 : false;
          const hasSevenPrimaryLinks = navLinks.length === 7;
          const noOverflow =
            document.documentElement.scrollWidth <= document.documentElement.clientWidth;
          return allSameRow && headerHeightOk && hasSevenPrimaryLinks && noOverflow;
        });
        expect(headerSingleRow).toBe(true);
      }

      if (vp.width === 375 || vp.width === 768 || vp.width === 1366) {
        await page.screenshot({
          path: path.join(ARTIFACT_DIR, `homepage-${vp.name}.png`),
          fullPage: true,
        });
        await page.screenshot({
          path: testInfo.outputPath(`citizen-homepage-${vp.name}.png`),
          fullPage: true,
        });
      }
    });
  }
});
