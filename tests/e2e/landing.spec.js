import { test, expect } from '@playwright/test';

test.describe('Landing Page', () => {
  test('loads successfully with correct title', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/MBTI|こどもMBTI/i);
  });

  test('displays main CTA button', async ({ page }) => {
    await page.goto('/');
    const ctaButton = page.locator('button, a').filter({ hasText: /テスト開始|テストを始め|始め/ });
    await expect(ctaButton.first()).toBeVisible();
  });

  test('has login button', async ({ page }) => {
    await page.goto('/');
    const loginButton = page.locator('button, a').filter({ hasText: /ログイン|login/i });
    await expect(loginButton.first()).toBeVisible();
  });

  test('has footer with legal links', async ({ page }) => {
    await page.goto('/');
    const footer = page.locator('footer, .site-footer');
    await expect(footer).toBeVisible();
    const legalLink = page.locator('a[href="/legal"]');
    await expect(legalLink.first()).toBeVisible();
  });

  test('CTA button navigates to survey', async ({ page }) => {
    await page.goto('/');
    const ctaButton = page.locator('button, a').filter({ hasText: /テスト開始|テストを始め|始め/ });
    await ctaButton.first().click();
    await page.waitForURL(/\/survey/, { timeout: 10000 });
    expect(page.url()).toContain('/survey');
  });
});
