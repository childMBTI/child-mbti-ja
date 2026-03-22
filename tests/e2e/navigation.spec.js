import { test, expect } from '@playwright/test';

test.describe('Site Navigation & Health', () => {
  test('all main routes return 200', async ({ request }) => {
    const routes = ['/', '/survey', '/login', '/pricing', '/legal'];
    for (const route of routes) {
      const response = await request.get(route);
      expect(response.status(), `${route} should return 200`).toBe(200);
    }
  });

  test('sitemap.xml exists', async ({ request }) => {
    const response = await request.get('/sitemap.xml');
    expect(response.status()).toBe(200);
  });

  test('no console errors on landing page', async ({ page }) => {
    const errors = [];
    page.on('console', msg => {
      if (msg.type() === 'error') errors.push(msg.text());
    });

    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2000);

    // Filter out known benign errors (e.g., analytics, third-party)
    const criticalErrors = errors.filter(e =>
      !e.includes('googletagmanager') &&
      !e.includes('googlesyndication') &&
      !e.includes('adsbygoogle') &&
      !e.includes('net::ERR') &&
      !e.includes('favicon') &&
      !e.includes('Content Security Policy') &&
      !e.includes('report-only')
    );

    expect(criticalErrors, `Console errors: ${criticalErrors.join('\n')}`).toHaveLength(0);
  });

  test('page loads within 5 seconds', async ({ page }) => {
    const start = Date.now();
    await page.goto('/');
    await page.waitForLoadState('domcontentloaded');
    const loadTime = Date.now() - start;
    expect(loadTime).toBeLessThan(5000);
  });

  test('mobile viewport renders correctly', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    // CTA button should still be visible on mobile
    const ctaButton = page.locator('button, a').filter({ hasText: /テスト開始|テストを始め|始め/ });
    await expect(ctaButton.first()).toBeVisible({ timeout: 10000 });
  });
});
