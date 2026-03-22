import { test, expect } from '@playwright/test';

test.describe('Login Page', () => {
  test('loads login page', async ({ page }) => {
    await page.goto('/login');
    await page.waitForLoadState('networkidle');

    const loginContent = page.locator('text=/ログイン|Google|メールアドレス/');
    await expect(loginContent.first()).toBeVisible({ timeout: 10000 });
  });

  test('has Google login button', async ({ page }) => {
    await page.goto('/login');
    await page.waitForLoadState('networkidle');

    const googleBtn = page.locator('button').filter({ hasText: /Google/ });
    await expect(googleBtn.first()).toBeVisible({ timeout: 10000 });
  });

  test('has email login form', async ({ page }) => {
    await page.goto('/login');
    await page.waitForLoadState('networkidle');

    const emailInput = page.locator('input[type="email"], input[placeholder*="メール"], input[placeholder*="email"]');
    await expect(emailInput.first()).toBeVisible({ timeout: 10000 });
  });

  test('has register toggle link', async ({ page }) => {
    await page.goto('/login');
    await page.waitForLoadState('networkidle');

    // Actual text on page: "アカウントをお持ちでない方はこちら"
    const registerToggle = page.locator('text=/アカウント.*こちら|お持ちでない/');
    await expect(registerToggle.first()).toBeVisible({ timeout: 10000 });
  });
});
