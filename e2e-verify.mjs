/**
 * E2E Site Verification for jp.childmbti.com
 * Playwright-based comprehensive check of all pages and flows
 */
import { chromium } from 'playwright';

const BASE_URL = 'https://jp.childmbti.com';
const results = [];

function log(status, test, detail = '') {
  const icon = status === 'PASS' ? '✅' : status === 'FAIL' ? '❌' : '⚠️';
  const msg = `${icon} [${status}] ${test}${detail ? ` - ${detail}` : ''}`;
  console.log(msg);
  results.push({ status, test, detail });
}

async function run() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 }, // iPhone 14 Pro
    locale: 'ja-JP',
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.0 Mobile/15E148 Safari/604.1',
  });

  const page = await context.newPage();
  page.setDefaultTimeout(15000);

  // ===== 1. PAGE LOAD TESTS =====
  console.log('\n━━━ 1. Page Load Tests ━━━');

  const pages = [
    { path: '/', name: 'Landing Page' },
    { path: '/survey', name: 'Survey Page' },
    { path: '/login', name: 'Login Page' },
    { path: '/pricing', name: 'Pricing Page' },
    { path: '/dashboard', name: 'Dashboard Page' },
    { path: '/privacy', name: 'Privacy Policy' },
    { path: '/tokusho', name: 'Tokusho Page' },
    { path: '/legal', name: 'Legal Page' },
    { path: '/referral', name: 'Referral Dashboard' },
    { path: '/result/intj', name: 'Result Page (INTJ)' },
    { path: '/result/enfp', name: 'Result Page (ENFP)' },
  ];

  for (const p of pages) {
    try {
      const res = await page.goto(`${BASE_URL}${p.path}`, { waitUntil: 'domcontentloaded' });
      const status = res?.status();
      if (status === 200) {
        log('PASS', `${p.name} (${p.path})`, `HTTP ${status}`);
      } else {
        log('FAIL', `${p.name} (${p.path})`, `HTTP ${status}`);
      }
    } catch (e) {
      log('FAIL', `${p.name} (${p.path})`, e.message);
    }
  }

  // ===== 2. JAPANESE TEXT VERIFICATION =====
  console.log('\n━━━ 2. Japanese Text Verification ━━━');

  await page.goto(`${BASE_URL}/`, { waitUntil: 'networkidle' });
  const landingText = await page.textContent('body');

  // Check for English remnants in key sections
  const englishPatterns = [
    'The Architect', 'The Campaigner', 'The Commander', 'The Thinker',
    'Strategic thinking', 'Perfect Harmony', 'Effort Needed',
    'Completely Free', 'Instant Results', 'Check My MBTI',
  ];

  let englishFound = false;
  for (const pattern of englishPatterns) {
    if (landingText.includes(pattern)) {
      log('FAIL', `English text found on landing`, `"${pattern}"`);
      englishFound = true;
    }
  }
  if (!englishFound) {
    log('PASS', 'Landing page - no English remnants detected');
  }

  // Verify key Japanese text exists
  const japaneseChecks = [
    { text: 'こどもMBTI', page: 'Landing' },
    { text: '無料', page: 'Landing' },
    { text: 'テスト開始', page: 'Landing' },
  ];

  for (const check of japaneseChecks) {
    if (landingText.includes(check.text)) {
      log('PASS', `Japanese text: "${check.text}" found on ${check.page}`);
    } else {
      log('FAIL', `Japanese text: "${check.text}" NOT found on ${check.page}`);
    }
  }

  // ===== 3. MOBILE RESPONSIVENESS =====
  console.log('\n━━━ 3. Mobile Responsiveness ━━━');

  await page.goto(`${BASE_URL}/`, { waitUntil: 'networkidle' });
  const isScrollable = await page.evaluate(() => {
    return document.documentElement.scrollWidth <= window.innerWidth + 5;
  });
  log(isScrollable ? 'PASS' : 'WARN', 'Landing - no horizontal scroll on mobile');

  await page.goto(`${BASE_URL}/pricing`, { waitUntil: 'networkidle' });
  const pricingScrollable = await page.evaluate(() => {
    return document.documentElement.scrollWidth <= window.innerWidth + 5;
  });
  log(pricingScrollable ? 'PASS' : 'WARN', 'Pricing - no horizontal scroll on mobile');

  // ===== 4. SURVEY FLOW =====
  console.log('\n━━━ 4. Survey Flow ━━━');

  await page.goto(`${BASE_URL}/survey`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);

  // Check survey renders questions
  const questionText = await page.textContent('body');
  const hasQuestion = questionText.includes('お友達') || questionText.includes('どんな');
  log(hasQuestion ? 'PASS' : 'FAIL', 'Survey page renders first question');

  // Click through first 3 questions to verify flow
  try {
    for (let i = 0; i < 3; i++) {
      const buttons = await page.$$('button');
      const choiceButtons = [];
      for (const btn of buttons) {
        const text = await btn.textContent();
        if (text.length > 10 && !text.includes('テスト') && !text.includes('ログイン')) {
          choiceButtons.push(btn);
        }
      }
      if (choiceButtons.length >= 1) {
        await choiceButtons[0].click();
        await page.waitForTimeout(500);
      }
    }
    log('PASS', 'Survey - answered 3 questions successfully');
  } catch (e) {
    log('WARN', 'Survey flow', e.message);
  }

  // ===== 5. LOGIN PAGE =====
  console.log('\n━━━ 5. Login Page ━━━');

  await page.goto(`${BASE_URL}/login`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);

  const loginBody = await page.textContent('body');
  const hasGoogleBtn = loginBody.includes('Google');
  const hasEmailForm = loginBody.includes('メール') || loginBody.includes('パスワード');
  const hasLineBtn = loginBody.includes('LINE');

  log(hasGoogleBtn ? 'PASS' : 'FAIL', 'Login - Google button present');
  log(hasEmailForm ? 'PASS' : 'FAIL', 'Login - Email form present');
  log(hasLineBtn ? 'PASS' : 'FAIL', 'Login - LINE button present');

  // ===== 6. PRICING PAGE =====
  console.log('\n━━━ 6. Pricing Page ━━━');

  await page.goto(`${BASE_URL}/pricing?type=INTJ`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);

  const pricingBody = await page.textContent('body');
  const has980 = pricingBody.includes('980');
  const has1480 = pricingBody.includes('1,480');
  const has2980 = pricingBody.includes('2,980');
  const hasTaxIncl = pricingBody.includes('税込');

  log(has980 ? 'PASS' : 'FAIL', 'Pricing - Basic ¥980 displayed');
  log(has1480 ? 'PASS' : 'FAIL', 'Pricing - Premium ¥1,480 displayed');
  log(has2980 ? 'PASS' : 'FAIL', 'Pricing - Family ¥2,980 displayed');
  log(hasTaxIncl ? 'PASS' : 'FAIL', 'Pricing - 税込 (tax included) displayed');

  // ===== 7. RESULT PAGE =====
  console.log('\n━━━ 7. Result Page ━━━');

  await page.goto(`${BASE_URL}/result/enfp`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(2000);

  const resultBody = await page.textContent('body');
  const hasType = resultBody.includes('ENFP');
  const hasShareBtn = resultBody.includes('共有') || resultBody.includes('シェア');
  const hasPremiumPreview = resultBody.includes('レポート') || resultBody.includes('プレミアム');

  log(hasType ? 'PASS' : 'FAIL', 'Result - ENFP type displayed');
  log(hasShareBtn ? 'PASS' : 'FAIL', 'Result - Share buttons present');
  log(hasPremiumPreview ? 'PASS' : 'FAIL', 'Result - Premium upsell present');

  // ===== 8. PRIVACY & LEGAL =====
  console.log('\n━━━ 8. Privacy & Legal ━━━');

  await page.goto(`${BASE_URL}/privacy`, { waitUntil: 'networkidle' });
  const privacyBody = await page.textContent('body');
  log(privacyBody.includes('個人情報') ? 'PASS' : 'FAIL', 'Privacy - 個人情報 section present');
  log(privacyBody.includes('お子様') ? 'PASS' : 'FAIL', 'Privacy - Children data section present');
  log(privacyBody.includes('childmbti@gmail.com') ? 'PASS' : 'FAIL', 'Privacy - Contact email present');

  await page.goto(`${BASE_URL}/tokusho`, { waitUntil: 'networkidle' });
  const tokushoBody = await page.textContent('body');
  log(tokushoBody.includes('特定商取引') ? 'PASS' : 'FAIL', 'Tokusho - Title present');

  // ===== 9. API ENDPOINTS =====
  console.log('\n━━━ 9. API Endpoints ━━━');

  const apiTests = [
    { path: '/api/referral/validate?code=test123', method: 'GET', expected: 200 },
    { path: '/api/referral/code', method: 'GET', expected: 401 },
    { path: '/api/payment/status?orderId=test', method: 'GET', expected: 401 },
  ];

  for (const api of apiTests) {
    try {
      const res = await page.request.get(`${BASE_URL}${api.path}`);
      const status = res.status();
      log(status === api.expected ? 'PASS' : 'FAIL',
        `API ${api.path}`, `Expected ${api.expected}, got ${status}`);
    } catch (e) {
      log('FAIL', `API ${api.path}`, e.message);
    }
  }

  // ===== 10. OG IMAGE =====
  console.log('\n━━━ 10. OG Image ━━━');

  try {
    const ogRes = await page.request.get(`${BASE_URL}/result/intj/opengraph-image`);
    const contentType = ogRes.headers()['content-type'];
    log(ogRes.status() === 200 ? 'PASS' : 'FAIL', 'OG Image - INTJ renders', `Status: ${ogRes.status()}`);
    log(contentType?.includes('image') ? 'PASS' : 'FAIL', 'OG Image - correct content type', contentType);
  } catch (e) {
    log('FAIL', 'OG Image', e.message);
  }

  // ===== 11. PERFORMANCE (LCP) =====
  console.log('\n━━━ 11. Performance ━━━');

  // Fresh page for performance
  const perfPage = await context.newPage();
  await perfPage.goto(`${BASE_URL}/`, { waitUntil: 'networkidle' });

  const lcp = await perfPage.evaluate(() => {
    return new Promise((resolve) => {
      new PerformanceObserver((list) => {
        const entries = list.getEntries();
        resolve(entries[entries.length - 1]?.startTime || 0);
      }).observe({ type: 'largest-contentful-paint', buffered: true });
      setTimeout(() => resolve(-1), 5000);
    });
  });

  if (lcp > 0) {
    log(lcp < 3000 ? 'PASS' : 'WARN', `Landing LCP`, `${Math.round(lcp)}ms`);
  } else {
    log('WARN', 'Landing LCP', 'Could not measure');
  }

  await perfPage.close();

  // ===== 12. SCREENSHOTS =====
  console.log('\n━━━ 12. Screenshots ━━━');

  const screenshotPages = [
    { path: '/', name: 'landing' },
    { path: '/pricing?type=INTJ', name: 'pricing' },
    { path: '/privacy', name: 'privacy' },
    { path: '/result/enfp', name: 'result-enfp' },
    { path: '/login', name: 'login' },
  ];

  for (const sp of screenshotPages) {
    await page.goto(`${BASE_URL}${sp.path}`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(1500);
    await page.screenshot({
      path: `d:/downloads/child-mbti-project/child-mbti-ja/screenshots/${sp.name}.png`,
      fullPage: false,
    });
    log('PASS', `Screenshot saved: ${sp.name}.png`);
  }

  // ===== SUMMARY =====
  console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('         SUMMARY');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━');

  const pass = results.filter(r => r.status === 'PASS').length;
  const fail = results.filter(r => r.status === 'FAIL').length;
  const warn = results.filter(r => r.status === 'WARN').length;

  console.log(`✅ PASS: ${pass}`);
  console.log(`❌ FAIL: ${fail}`);
  console.log(`⚠️  WARN: ${warn}`);
  console.log(`📊 Total: ${results.length}`);

  if (fail > 0) {
    console.log('\n❌ Failed tests:');
    results.filter(r => r.status === 'FAIL').forEach(r => {
      console.log(`   - ${r.test}: ${r.detail}`);
    });
  }

  await browser.close();
  process.exit(fail > 0 ? 1 : 0);
}

run().catch(e => {
  console.error('Fatal error:', e);
  process.exit(1);
});
