import { test, expect } from '@playwright/test';

test.describe('Survey Page', () => {
  test('loads survey page with question', async ({ page }) => {
    await page.goto('/survey');
    await page.waitForLoadState('networkidle');

    const questionIndicator = page.locator('.progress-text');
    await expect(questionIndicator).toBeVisible({ timeout: 10000 });
  });

  test('can select choice and click next', async ({ page }) => {
    await page.goto('/survey');
    await page.waitForLoadState('networkidle');

    // Click first choice button (A)
    const choiceButton = page.locator('.choice-button');
    await choiceButton.first().waitFor({ state: 'visible', timeout: 10000 });
    await choiceButton.first().click();

    // Click next button
    const nextButton = page.locator('.next-button');
    await expect(nextButton).toBeEnabled({ timeout: 5000 });
    await nextButton.click();

    // Should advance to question 2
    await page.waitForTimeout(500);
    const q2Indicator = page.locator('.progress-text');
    await expect(q2Indicator).toContainText('第 2 問', { timeout: 5000 });
  });

  test('can complete full survey and get result', async ({ page }) => {
    test.setTimeout(120000); // 2 minutes for full survey

    await page.goto('/survey');
    await page.waitForLoadState('networkidle');

    for (let i = 0; i < 24; i++) {
      const choiceButton = page.locator('.choice-button');
      await choiceButton.first().waitFor({ state: 'visible', timeout: 10000 });

      // Click first choice (A)
      await choiceButton.first().click();
      await page.waitForTimeout(300);

      // Click next button
      const nextButton = page.locator('.next-button');
      await expect(nextButton).toBeEnabled({ timeout: 5000 });
      await nextButton.click();

      // Wait for transition
      await page.waitForTimeout(600);
    }

    // Result URL can be lowercase - e.g. /result/estj or /result/ESTJ
    await page.waitForURL(/\/result\/[a-zA-Z]{4}/i, { timeout: 30000 });
    expect(page.url()).toMatch(/\/result\/[a-zA-Z]{4}/i);
  });
});
