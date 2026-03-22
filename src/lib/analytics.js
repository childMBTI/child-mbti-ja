/**
 * GA4 Conversion Tracking Utility
 * Sends events to Google Analytics via gtag()
 */

function gtag(...args) {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag(...args)
  }
}

/** User signed up */
export function trackSignUp(method) {
  gtag('event', 'sign_up', { method })
}

/** User logged in */
export function trackLogin(method) {
  gtag('event', 'login', { method })
}

/** MBTI test completed */
export function trackTestCompleted(mbtiType) {
  gtag('event', 'test_completed', {
    event_category: 'engagement',
    mbti_type: mbtiType,
  })
}

/** User viewed pricing / premium upsell */
export function trackPremiumUpsellViewed(mbtiType) {
  gtag('event', 'premium_upsell_viewed', {
    event_category: 'monetization',
    mbti_type: mbtiType,
  })
}

/** User clicked purchase from result or pricing page */
export function trackBeginCheckout(tier, amount, mbtiType) {
  gtag('event', 'begin_checkout', {
    currency: 'JPY',
    value: amount,
    items: [
      {
        item_name: `${tier}-report`,
        price: amount,
        currency: 'JPY',
        quantity: 1,
      },
    ],
    mbti_type: mbtiType,
  })
}

/** Purchase completed (called from dashboard on successful payment) */
export function trackPurchase(orderId, tier, amount) {
  gtag('event', 'purchase', {
    transaction_id: orderId,
    currency: 'JPY',
    value: amount,
    items: [
      {
        item_name: `${tier}-report`,
        price: amount,
        currency: 'JPY',
        quantity: 1,
      },
    ],
  })
}

/** PDF downloaded */
export function trackPdfDownloaded(mbtiType, tier) {
  gtag('event', 'pdf_downloaded', {
    event_category: 'monetization',
    mbti_type: mbtiType,
    tier,
  })
}

/** User shared result via social */
export function trackShare(method, mbtiType) {
  gtag('event', 'share', {
    method,
    content_type: 'mbti_result',
    mbti_type: mbtiType,
  })
}

/** Referral link shared */
export function trackReferralShared(method) {
  gtag('event', 'referral_shared', {
    event_category: 'referral',
    method,
  })
}

/** Referral signup (someone signed up via referral) */
export function trackReferralSignup() {
  gtag('event', 'generate_lead', {
    currency: 'JPY',
    value: 0,
  })
}
