import crypto from 'crypto'

/**
 * Verifies a KOMOJU webhook signature using HMAC-SHA256
 * KOMOJU sends the signature in the X-Komoju-Signature header
 *
 * @param {string|Buffer} rawBody - The raw request body (must be the original bytes, not parsed)
 * @param {string} signature - The value from the X-Komoju-Signature header
 * @returns {boolean} True if the signature is valid, false otherwise
 */
export function verifyWebhookSignature(rawBody, signature) {
  const webhookSecret = process.env.KOMOJU_WEBHOOK_SECRET

  if (!webhookSecret) {
    console.error('KOMOJU_WEBHOOK_SECRET environment variable is not set')
    return false
  }

  if (!signature) {
    return false
  }

  try {
    const bodyString = typeof rawBody === 'string' ? rawBody : rawBody.toString('utf8')
    const expectedSignature = crypto
      .createHmac('sha256', webhookSecret)
      .update(bodyString)
      .digest('hex')

    // Use timingSafeEqual to prevent timing attacks
    const signatureBuffer = Buffer.from(signature, 'hex')
    const expectedBuffer = Buffer.from(expectedSignature, 'hex')

    if (signatureBuffer.length !== expectedBuffer.length) {
      return false
    }

    return crypto.timingSafeEqual(signatureBuffer, expectedBuffer)
  } catch (err) {
    console.error('Error verifying webhook signature:', err)
    return false
  }
}
