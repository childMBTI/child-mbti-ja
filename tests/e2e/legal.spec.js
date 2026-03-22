import { test, expect } from '@playwright/test';

test.describe('Legal Page', () => {
  test('loads legal page with 特定商取引法 content', async ({ page }) => {
    await page.goto('/legal');
    await page.waitForLoadState('networkidle');

    const title = page.locator('text=/特定商取引法/');
    await expect(title.first()).toBeVisible({ timeout: 10000 });
  });

  test('displays seller information', async ({ page }) => {
    await page.goto('/legal');
    await page.waitForLoadState('networkidle');

    // Should show seller name
    const seller = page.locator('text=/カン・ドクホ|Kang/');
    await expect(seller.first()).toBeVisible({ timeout: 10000 });
  });

  test('displays pricing information', async ({ page }) => {
    await page.goto('/legal');
    await page.waitForLoadState('networkidle');

    await expect(page.locator('text=980').first()).toBeVisible({ timeout: 10000 });
  });

  test('has privacy policy section', async ({ page }) => {
    await page.goto('/legal');
    await page.waitForLoadState('networkidle');

    const privacy = page.locator('text=/プライバシー/');
    await expect(privacy.first()).toBeVisible({ timeout: 10000 });
  });

  test('has contact email', async ({ page }) => {
    await page.goto('/legal');
    await page.waitForLoadState('networkidle');

    const email = page.locator('text=admin@childmbti.com');
    await expect(email.first()).toBeVisible({ timeout: 10000 });
  });
});
