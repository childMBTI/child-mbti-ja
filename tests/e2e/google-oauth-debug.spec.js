import { test, expect } from '@playwright/test';

test('detailed Google OAuth flow diagnosis', async ({ page }) => {
  const allRequests = [];
  const allResponses = [];
  const consoleMessages = [];
  const errors = [];

  // Capture all network activity
  page.on('request', req => {
    const url = req.url();
    if (url.includes('supabase') || url.includes('google') || url.includes('accounts') || url.includes('auth')) {
      allRequests.push({
        url: url.substring(0, 300),
        method: req.method(),
        resourceType: req.resourceType(),
      });
    }
  });

  page.on('response', res => {
    const url = res.url();
    if (url.includes('supabase') || url.includes('google') || url.includes('accounts') || url.includes('auth')) {
      allResponses.push({
        url: url.substring(0, 300),
        status: res.status(),
        statusText: res.statusText(),
      });
    }
  });

  page.on('console', msg => {
    consoleMessages.push({ type: msg.type(), text: msg.text() });
  });

  page.on('pageerror', err => {
    errors.push(err.message);
  });

  // Step 1: Load login page
  console.log('\n========== STEP 1: Loading login page ==========');
  await page.goto('https://jp.childmbti.com/login');
  await page.waitForLoadState('networkidle');
  console.log('Login page loaded. URL:', page.url());
  await page.screenshot({ path: 'test-results/oauth-step1-login.png' });

  // Step 2: Click Google login button
  console.log('\n========== STEP 2: Clicking Google login ==========');
  const googleBtn = page.locator('button').filter({ hasText: /Google/ });
  await expect(googleBtn.first()).toBeVisible({ timeout: 10000 });

  // Listen for popup (in case OAuth opens in popup)
  const popupPromise = page.context().waitForEvent('page', { timeout: 5000 }).catch(() => null);

  await googleBtn.first().click();

  // Check for popup
  const popup = await popupPromise;
  if (popup) {
    console.log('POPUP DETECTED! URL:', popup.url());
    await popup.screenshot({ path: 'test-results/oauth-popup.png' });
  }

  // Step 3: Wait for navigation to Google
  console.log('\n========== STEP 3: Waiting for Google redirect ==========');
  try {
    await page.waitForURL(/accounts\.google\.com|supabase\.co/, { timeout: 15000 });
    console.log('Redirected to:', page.url());
  } catch (e) {
    console.log('No redirect happened. Still on:', page.url());
  }

  await page.waitForTimeout(3000);
  await page.screenshot({ path: 'test-results/oauth-step2-google.png' });

  // Step 4: Analyze the Google OAuth URL
  const currentUrl = page.url();
  console.log('\n========== STEP 4: URL Analysis ==========');
  console.log('Current URL:', currentUrl);

  if (currentUrl.includes('accounts.google.com')) {
    try {
      const urlObj = new URL(currentUrl);
      console.log('\n--- Google OAuth Parameters ---');
      console.log('redirect_uri:', urlObj.searchParams.get('redirect_uri'));
      console.log('client_id:', urlObj.searchParams.get('client_id'));
      console.log('scope:', urlObj.searchParams.get('scope'));
      console.log('response_type:', urlObj.searchParams.get('response_type'));
      console.log('state:', urlObj.searchParams.get('state')?.substring(0, 50) + '...');
      console.log('access_type:', urlObj.searchParams.get('access_type'));
      console.log('code_challenge:', urlObj.searchParams.get('code_challenge')?.substring(0, 30) + '...');
      console.log('code_challenge_method:', urlObj.searchParams.get('code_challenge_method'));
      console.log('prompt:', urlObj.searchParams.get('prompt'));
      console.log('flowName:', urlObj.searchParams.get('flowName'));
    } catch (e) {
      console.log('Could not parse URL:', e.message);
    }
  }

  // Step 5: Check page content for errors
  console.log('\n========== STEP 5: Page Content Check ==========');
  const pageContent = await page.textContent('body');
  if (pageContent.includes('error') || pageContent.includes('Error') || pageContent.includes('blocked') || pageContent.includes('denied')) {
    console.log('ERROR DETECTED IN PAGE CONTENT:');
    console.log(pageContent.substring(0, 500));
  }

  // Check for specific Google error messages
  const errorSelectors = [
    'text=/Access blocked/i',
    'text=/error/i',
    'text=/redirect_uri_mismatch/i',
    'text=/This app isn/i',
    'text=/hasn.*verified/i',
    'text=/unauthorized/i',
  ];

  for (const selector of errorSelectors) {
    try {
      const el = page.locator(selector);
      const count = await el.count();
      if (count > 0) {
        const text = await el.first().textContent();
        console.log(`FOUND ERROR (${selector}):`, text.substring(0, 200));
      }
    } catch (e) {
      // ignore
    }
  }

  // Step 6: Summary
  console.log('\n========== SUMMARY ==========');
  console.log(`Total auth requests: ${allRequests.length}`);
  allRequests.forEach(r => console.log(`  ${r.method} [${r.resourceType}] ${r.url}`));
  console.log(`\nTotal auth responses: ${allResponses.length}`);
  allResponses.forEach(r => console.log(`  ${r.status} ${r.statusText} ${r.url}`));
  console.log(`\nConsole messages: ${consoleMessages.length}`);
  consoleMessages.forEach(m => console.log(`  [${m.type}] ${m.text.substring(0, 200)}`));
  console.log(`\nPage errors: ${errors.length}`);
  errors.forEach(e => console.log(`  ${e}`));
});
