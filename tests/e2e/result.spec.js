import { test, expect } from '@playwright/test';

const MBTI_TYPES = ['INTJ', 'INTP', 'ENTJ', 'ENTP', 'INFJ', 'INFP', 'ENFJ', 'ENFP',
                     'ISTJ', 'ISFJ', 'ESTJ', 'ESFJ', 'ISTP', 'ISFP', 'ESTP', 'ESFP'];

test.describe('Result Pages', () => {
  // Test a few representative types
  for (const type of ['INTJ', 'ENFP', 'ISTJ', 'ESFP']) {
    test(`${type} result page loads correctly`, async ({ page }) => {
      await page.goto(`/result/${type}`);
      await page.waitForLoadState('networkidle');

      // Should display the MBTI type
      const typeText = page.locator(`text=${type}`);
      await expect(typeText.first()).toBeVisible({ timeout: 10000 });
    });

    test(`${type} result page has premium CTA`, async ({ page }) => {
      await page.goto(`/result/${type}`);
      await page.waitForLoadState('networkidle');

      // Should have a premium CTA section
      const premiumCta = page.locator('text=/詳細レポート|レポートを見る|プレミアム/');
      await expect(premiumCta.first()).toBeVisible({ timeout: 10000 });
    });
  }

  test('all 16 MBTI result pages return 200', async ({ request }) => {
    for (const type of MBTI_TYPES) {
      const response = await request.get(`/result/${type}`);
      expect(response.status(), `${type} page should return 200`).toBe(200);
    }
  });
});
