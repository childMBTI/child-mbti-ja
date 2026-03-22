/**
 * Comprehensive Smoke Test for jp.childmbti.com
 * Full user journey: Landing → Survey → Result → Pricing → Auth flows
 */
import { chromium } from 'playwright';

const BASE_URL = 'https://jp.childmbti.com';
const results = [];
let totalTime = 0;

function log(status, test, detail = '') {
  const icon = status === 'PASS' ? '✅' : status === 'FAIL' ? '❌' : '⚠️';
  console.log(`${icon} [${status}] ${test}${detail ? ` - ${detail}` : ''}`);
  results.push({ status, test, detail });
}

async function run() {
  const startAll = Date.now();
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    locale: 'ja-JP',
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X)',
  });

  const page = await context.newPage();
  page.setDefaultTimeout(15000);

  // Collect console errors
  const consoleErrors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });

  // ===== 1. FULL SURVEY FLOW =====
  console.log('\n━━━ 1. Full Survey Flow (24 Questions) ━━━');

  await page.goto(`${BASE_URL}/survey`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);

  let questionsAnswered = 0;
  let surveyCompleted = false;
  let resultType = null;

  try {
    for (let i = 0; i < 30; i++) { // Max 30 iterations (24 questions + buffer)
      const bodyText = await page.textContent('body');

      // Check if redirected to result page
      if (page.url().includes('/result/')) {
        surveyCompleted = true;
        resultType = page.url().split('/result/')[1].split('?')[0].toUpperCase();
        break;
      }

      // Find answer buttons (exclude nav buttons)
      const buttons = await page.$$('button');
      const choiceButtons = [];
      for (const btn of buttons) {
        const text = await btn.textContent();
        const isVisible = await btn.isVisible();
        if (isVisible && text.length > 5 && !text.includes('ログイン') && !text.includes('テスト開始') && !text.includes('戻る')) {
          choiceButtons.push(btn);
        }
      }

      if (choiceButtons.length >= 2) {
        // Randomly pick first or second option
        const idx = Math.random() > 0.5 ? 1 : 0;
        await choiceButtons[Math.min(idx, choiceButtons.length - 1)].click();
        questionsAnswered++;
        await page.waitForTimeout(400);
      } else if (choiceButtons.length === 0) {
        // Maybe a "next" or "start" button
        const nextBtn = await page.$('button:has-text("次へ"), button:has-text("開始"), button:has-text("テスト")');
        if (nextBtn) {
          await nextBtn.click();
          await page.waitForTimeout(400);
        } else {
          break;
        }
      }
    }

    log(questionsAnswered >= 20 ? 'PASS' : 'WARN', `Survey questions answered: ${questionsAnswered}`);
    log(surveyCompleted ? 'PASS' : 'FAIL', 'Survey completed with result redirect', resultType ? `Type: ${resultType}` : 'No redirect');
  } catch (e) {
    log('FAIL', 'Survey flow error', e.message);
  }

  // ===== 2. RESULT PAGE DEEP CHECK =====
  console.log('\n━━━ 2. Result Page Deep Check ━━━');

  const resultUrl = resultType ? `${BASE_URL}/result/${resultType.toLowerCase()}` : `${BASE_URL}/result/enfp`;
  await page.goto(resultUrl, { waitUntil: 'networkidle' });
  await page.waitForTimeout(2000);

  const resultBody = await page.textContent('body');

  // Check all expected sections
  const resultChecks = [
    { name: 'MBTI type displayed', check: resultBody.includes(resultType || 'ENFP') },
    { name: 'Share button', check: resultBody.includes('シェア') || resultBody.includes('共有') },
    { name: 'Premium upsell', check: resultBody.includes('レポート') || resultBody.includes('プレミアム') || resultBody.includes('詳細') },
    { name: 'Result description present', check: resultBody.length > 500 },
  ];

  for (const rc of resultChecks) {
    log(rc.check ? 'PASS' : 'FAIL', `Result - ${rc.name}`);
  }

  // Check share buttons are functional
  const shareButtons = await page.$$('button');
  let shareCount = 0;
  for (const btn of shareButtons) {
    const text = await btn.textContent();
    if (text.includes('シェア') || text.includes('共有') || text.includes('Twitter') || text.includes('LINE') || text.includes('Facebook') || text.includes('コピー')) {
      shareCount++;
    }
  }
  log(shareCount >= 1 ? 'PASS' : 'WARN', `Result - ${shareCount} share buttons found`);

  // ===== 3. PRICING PAGE INTERACTION =====
  console.log('\n━━━ 3. Pricing Page Interaction ━━━');

  const testType = resultType || 'ENFP';
  await page.goto(`${BASE_URL}/pricing?type=${testType}`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);

  const pricingBody = await page.textContent('body');

  // Verify all 3 tiers
  log(pricingBody.includes('980') ? 'PASS' : 'FAIL', 'Pricing - Basic ¥980');
  log(pricingBody.includes('1,480') ? 'PASS' : 'FAIL', 'Pricing - Premium ¥1,480');
  log(pricingBody.includes('2,980') ? 'PASS' : 'FAIL', 'Pricing - Family ¥2,980');
  log(pricingBody.includes('税込') ? 'PASS' : 'FAIL', 'Pricing - 税込 label');
  log(pricingBody.includes(testType) ? 'PASS' : 'FAIL', `Pricing - Type ${testType} shown in header`);

  // Check purchase buttons exist
  const purchaseButtons = await page.$$('button');
  let purchaseBtnCount = 0;
  for (const btn of purchaseButtons) {
    const text = await btn.textContent();
    if (text.includes('購入') || text.includes('申し込む') || text.includes('レポート') || text.includes('選択')) {
      purchaseBtnCount++;
    }
  }
  log(purchaseBtnCount >= 3 ? 'PASS' : 'WARN', `Pricing - ${purchaseBtnCount} purchase buttons`);

  // Try clicking a purchase button (should redirect to login)
  try {
    const buyBtn = await page.$('button:has-text("購入"), button:has-text("申し込む"), button:has-text("選択")');
    if (buyBtn) {
      await buyBtn.click();
      await page.waitForTimeout(2000);
      const afterClickUrl = page.url();
      log(afterClickUrl.includes('/login') || afterClickUrl.includes('/pricing') ? 'PASS' : 'WARN',
        'Pricing - Buy button click handled', `Navigated to: ${afterClickUrl.split('.com')[1]}`);
    }
  } catch (e) {
    log('WARN', 'Pricing - Buy button click', e.message);
  }

  // ===== 4. LOGIN PAGE ELEMENTS =====
  console.log('\n━━━ 4. Login Page Elements ━━━');

  await page.goto(`${BASE_URL}/login`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);

  const loginBody = await page.textContent('body');
  log(loginBody.includes('Google') ? 'PASS' : 'FAIL', 'Login - Google button');
  log(loginBody.includes('メール') || loginBody.includes('メールアドレス') ? 'PASS' : 'FAIL', 'Login - Email field');
  log(loginBody.includes('パスワード') ? 'PASS' : 'FAIL', 'Login - Password field');
  log(loginBody.includes('LINE') ? 'PASS' : 'FAIL', 'Login - LINE button');
  log(loginBody.includes('近日公開') ? 'PASS' : 'WARN', 'Login - LINE coming soon badge');

  // Test email validation
  try {
    const emailInput = await page.$('input[type="email"], input[placeholder*="email"]');
    if (emailInput) {
      await emailInput.fill('test@example.com');
      const passwordInput = await page.$('input[type="password"]');
      if (passwordInput) {
        await passwordInput.fill('testpassword123');
      }
      log('PASS', 'Login - Form fields accept input');
    }
  } catch (e) {
    log('WARN', 'Login - Form interaction', e.message);
  }

  // ===== 5. NAVIGATION & LINKS =====
  console.log('\n━━━ 5. Navigation & Links ━━━');

  await page.goto(`${BASE_URL}/`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(500);

  // Check footer links
  const links = await page.$$('a');
  const footerLinks = [];
  for (const link of links) {
    const href = await link.getAttribute('href');
    const text = await link.textContent();
    if (href && (href.includes('/privacy') || href.includes('/tokusho') || href.includes('/legal'))) {
      footerLinks.push({ href, text: text.trim() });
    }
  }

  log(footerLinks.some(l => l.href.includes('/privacy')) ? 'PASS' : 'FAIL', 'Footer - Privacy link');
  log(footerLinks.some(l => l.href.includes('/tokusho')) ? 'PASS' : 'FAIL', 'Footer - Tokusho link');
  log(footerLinks.some(l => l.href.includes('/legal')) ? 'PASS' : 'FAIL', 'Footer - Legal link');

  // Check multilingual links
  const altLinks = await page.$$('link[hreflang]');
  log(altLinks.length >= 4 ? 'PASS' : 'WARN', `Multilingual - ${altLinks.length} hreflang links`);

  // ===== 6. REFERRAL SYSTEM =====
  console.log('\n━━━ 6. Referral System ━━━');

  // Test referral validation API
  try {
    const res = await page.request.get(`${BASE_URL}/api/referral/validate?code=TEST1234`);
    log(res.status() === 200 ? 'PASS' : 'FAIL', 'Referral validate API', `Status: ${res.status()}`);
    const body = await res.json();
    log(body.valid !== undefined ? 'PASS' : 'FAIL', 'Referral validate response format');
  } catch (e) {
    log('FAIL', 'Referral validate API', e.message);
  }

  // Test referral code API (should require auth)
  try {
    const res = await page.request.get(`${BASE_URL}/api/referral/code`);
    log(res.status() === 401 ? 'PASS' : 'FAIL', 'Referral code API requires auth', `Status: ${res.status()}`);
  } catch (e) {
    log('FAIL', 'Referral code API', e.message);
  }

  // Test referral landing page
  await page.goto(`${BASE_URL}/referral/TEST1234`, { waitUntil: 'domcontentloaded' });
  log(page.url().includes('/referral') || page.url().includes('/survey') ? 'PASS' : 'WARN',
    'Referral landing page loads');

  // ===== 7. OG IMAGES =====
  console.log('\n━━━ 7. OG Images ━━━');

  const ogTypes = ['intj', 'enfp', 'istp', 'esfj'];
  for (const type of ogTypes) {
    try {
      const res = await page.request.get(`${BASE_URL}/result/${type}/opengraph-image`);
      const contentType = res.headers()['content-type'];
      log(res.status() === 200 && contentType?.includes('image') ? 'PASS' : 'FAIL',
        `OG Image ${type.toUpperCase()}`, `${res.status()}, ${contentType}`);
    } catch (e) {
      log('FAIL', `OG Image ${type.toUpperCase()}`, e.message);
    }
  }

  // ===== 8. CONSOLE ERRORS =====
  console.log('\n━━━ 8. Console Errors ━━━');

  if (consoleErrors.length === 0) {
    log('PASS', 'No console errors detected');
  } else {
    const criticalErrors = consoleErrors.filter(e => !e.includes('favicon') && !e.includes('analytics') && !e.includes('gtm'));
    if (criticalErrors.length === 0) {
      log('PASS', 'No critical console errors', `${consoleErrors.length} non-critical warnings`);
    } else {
      log('WARN', `${criticalErrors.length} console errors`, criticalErrors.slice(0, 3).join(' | '));
    }
  }

  // ===== 9. ALL 16 RESULT PAGES =====
  console.log('\n━━━ 9. All 16 MBTI Result Pages ━━━');

  const mbtiTypes = ['intj', 'intp', 'entj', 'entp', 'infj', 'infp', 'enfj', 'enfp',
                      'istj', 'isfj', 'estj', 'esfj', 'istp', 'isfp', 'estp', 'esfp'];

  let allResultsOk = true;
  for (const type of mbtiTypes) {
    try {
      const res = await page.goto(`${BASE_URL}/result/${type}`, { waitUntil: 'domcontentloaded' });
      const status = res?.status();
      if (status !== 200) {
        log('FAIL', `Result page ${type.toUpperCase()}`, `HTTP ${status}`);
        allResultsOk = false;
      }
    } catch (e) {
      log('FAIL', `Result page ${type.toUpperCase()}`, e.message);
      allResultsOk = false;
    }
  }
  log(allResultsOk ? 'PASS' : 'FAIL', 'All 16 MBTI result pages load (200)');

  // ===== 10. PERFORMANCE METRICS =====
  console.log('\n━━━ 10. Performance Metrics ━━━');

  const perfPages = [
    { path: '/', name: 'Landing' },
    { path: '/survey', name: 'Survey' },
    { path: '/pricing?type=INTJ', name: 'Pricing' },
    { path: '/result/enfp', name: 'Result' },
  ];

  for (const pp of perfPages) {
    const start = Date.now();
    await page.goto(`${BASE_URL}${pp.path}`, { waitUntil: 'domcontentloaded' });
    const loadTime = Date.now() - start;
    log(loadTime < 3000 ? 'PASS' : 'WARN', `${pp.name} load time`, `${loadTime}ms`);
  }

  // ===== SUMMARY =====
  totalTime = Date.now() - startAll;

  console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('    COMPREHENSIVE SMOKE TEST');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

  const pass = results.filter(r => r.status === 'PASS').length;
  const fail = results.filter(r => r.status === 'FAIL').length;
  const warn = results.filter(r => r.status === 'WARN').length;

  console.log(`\n✅ PASS: ${pass}`);
  console.log(`❌ FAIL: ${fail}`);
  console.log(`⚠️  WARN: ${warn}`);
  console.log(`📊 Total: ${results.length}`);
  console.log(`⏱️  Time: ${(totalTime / 1000).toFixed(1)}s`);

  if (fail > 0) {
    console.log('\n❌ Failed tests:');
    results.filter(r => r.status === 'FAIL').forEach(r => {
      console.log(`   - ${r.test}: ${r.detail}`);
    });
  }

  if (warn > 0) {
    console.log('\n⚠️  Warnings:');
    results.filter(r => r.status === 'WARN').forEach(r => {
      console.log(`   - ${r.test}: ${r.detail}`);
    });
  }

  console.log('\n✨ Smoke test complete!');
  await browser.close();
  process.exit(fail > 0 ? 1 : 0);
}

run().catch(e => {
  console.error('Fatal error:', e);
  process.exit(1);
});
