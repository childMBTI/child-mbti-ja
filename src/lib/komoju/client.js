const KOMOJU_BASE_URL = 'https://komoju.com/api/v1'

function getAuthHeader() {
  const secretKey = process.env.KOMOJU_SECRET_KEY
  if (!secretKey) {
    throw new Error('KOMOJU_SECRET_KEY environment variable is not set')
  }
  // Basic auth: secret key as username, empty password
  const credentials = Buffer.from(`${secretKey}:`).toString('base64')
  return `Basic ${credentials}`
}

/**
 * Creates a KOMOJU hosted checkout session
 * @param {Object} params
 * @param {number} params.amount - Amount in smallest currency unit (e.g. JPY: whole yen)
 * @param {string} params.currency - Currency code (e.g. 'JPY')
 * @param {string} params.customerEmail - Customer email address
 * @param {string[]} params.paymentMethods - Array of payment method types
 * @param {string} params.returnUrl - URL to redirect after payment
 * @param {Object} params.metadata - Additional metadata (orderId, userId, tier, etc.)
 * @returns {Promise<Object>} KOMOJU session object
 */
export async function createSession({
  amount,
  currency,
  customerEmail,
  paymentMethods,
  returnUrl,
  metadata,
}) {
  const body = {
    amount,
    currency: currency || 'JPY',
    default_locale: 'ja',
    payment_types: paymentMethods || ['credit_card', 'paypay', 'konbini'],
    return_url: returnUrl,
    metadata: metadata || {},
  }

  if (customerEmail) {
    body.email = customerEmail
  }

  const response = await fetch(`${KOMOJU_BASE_URL}/sessions`, {
    method: 'POST',
    headers: {
      Authorization: getAuthHeader(),
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(body),
  })

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}))
    throw new Error(
      `KOMOJU createSession failed: ${response.status} ${response.statusText} - ${JSON.stringify(errorData)}`
    )
  }

  return response.json()
}

/**
 * Gets payment details by payment ID
 * @param {string} paymentId - KOMOJU payment ID
 * @returns {Promise<Object>} KOMOJU payment object
 */
export async function getPayment(paymentId) {
  const response = await fetch(`${KOMOJU_BASE_URL}/payments/${paymentId}`, {
    method: 'GET',
    headers: {
      Authorization: getAuthHeader(),
      Accept: 'application/json',
    },
  })

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}))
    throw new Error(
      `KOMOJU getPayment failed: ${response.status} ${response.statusText} - ${JSON.stringify(errorData)}`
    )
  }

  return response.json()
}
