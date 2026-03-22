export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { verifyWebhookSignature } from '@/lib/komoju/webhooks'

// Use service role for DB updates in webhook handler (bypasses RLS)
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
)

const STATUS_MAP = {
  'payment.captured': 'paid',
  'payment.failed': 'failed',
  'payment.expired': 'expired',
  'payment.refunded': 'refunded',
}

export async function POST(request) {
  try {
    // Read raw body for signature verification
    const rawBody = await request.text()
    const signature = request.headers.get('x-komoju-signature') || ''

    // Verify webhook signature
    if (!verifyWebhookSignature(rawBody, signature)) {
      console.error('Invalid KOMOJU webhook signature')
      return NextResponse.json(
        { error: 'Invalid signature' },
        { status: 401 }
      )
    }

    // Parse event
    let event
    try {
      event = JSON.parse(rawBody)
    } catch {
      return NextResponse.json(
        { error: 'Invalid JSON body' },
        { status: 400 }
      )
    }

    const eventType = event.type
    const newStatus = STATUS_MAP[eventType]

    // Only process known event types
    if (!newStatus) {
      // Return 200 for unknown events so KOMOJU doesn't retry
      return NextResponse.json({ received: true, handled: false })
    }

    // Extract orderId from payment metadata
    const orderId = event?.data?.metadata?.orderId
    if (!orderId) {
      console.error('No orderId in KOMOJU webhook metadata:', event)
      return NextResponse.json(
        { error: 'Missing orderId in metadata' },
        { status: 400 }
      )
    }

    // Fetch current order
    const { data: order, error: fetchError } = await supabaseAdmin
      .from('orders')
      .select('id, status, mbti_type, product_id, user_id, referral_credit_used')
      .eq('id', orderId)
      .single()

    if (fetchError || !order) {
      console.error('Order not found for webhook:', orderId, fetchError)
      return NextResponse.json(
        { error: 'Order not found' },
        { status: 404 }
      )
    }

    // Idempotency: skip if order already has the matching status
    if (order.status === newStatus) {
      return NextResponse.json({ received: true, handled: false, reason: 'already_processed' })
    }

    // Build update payload
    const updatePayload = { status: newStatus }

    if (eventType === 'payment.captured') {
      updatePayload.payment_method = event?.data?.payment_method_type || null
      updatePayload.paid_at = new Date().toISOString()
    }

    // Update order status
    const { error: updateError } = await supabaseAdmin
      .from('orders')
      .update(updatePayload)
      .eq('id', orderId)

    if (updateError) {
      console.error('Failed to update order status:', updateError)
      return NextResponse.json(
        { error: 'Failed to update order' },
        { status: 500 }
      )
    }

    // For payment.captured: deduct referral credit + tier-specific post-payment actions
    if (eventType === 'payment.captured') {
      // Deduct referral credit if used
      if (order.referral_credit_used > 0 && order.user_id) {
        const { data: profile } = await supabaseAdmin
          .from('profiles')
          .select('referral_credit')
          .eq('id', order.user_id)
          .single()

        if (profile) {
          const newBalance = Math.max(0, (profile.referral_credit || 0) - order.referral_credit_used)
          await supabaseAdmin
            .from('profiles')
            .update({ referral_credit: newBalance })
            .eq('id', order.user_id)
        }
      }

      const mbtiType = order.mbti_type

      // Fetch tier from product
      let tier = null
      if (order.product_id) {
        const { data: product } = await supabaseAdmin
          .from('products')
          .select('tier')
          .eq('id', order.product_id)
          .single()
        tier = product?.tier || null
      }

      // Handle relationship report purchases
      if (tier === 'relationship') {
        const connectionId = event?.data?.metadata?.connectionId

        if (connectionId) {
          // Fetch connection details to populate relationship_reports
          const { data: connection, error: connError } = await supabaseAdmin
            .from('connections')
            .select('id, relation_type, related_mbti, child_id, children(mbti_type)')
            .eq('id', connectionId)
            .single()

          if (!connError && connection) {
            const childMbti = connection.children?.mbti_type || mbtiType
            const relatedMbti = connection.related_mbti || ''

            const { error: reportError } = await supabaseAdmin
              .from('relationship_reports')
              .insert({
                user_id: order.user_id,
                connection_id: connectionId,
                order_id: orderId,
                child_mbti: childMbti,
                related_mbti: relatedMbti,
                relation_type: connection.relation_type,
                report_data: null,
              })

            if (reportError) {
              console.error('Failed to create relationship_report record:', reportError)
            }
          } else {
            console.error('Connection not found for relationship report:', connectionId, connError)
          }
        } else {
          console.error('No connectionId in KOMOJU metadata for relationship-report order:', orderId)
        }
      } else {
        // Fire and forget PDF generation for non-relationship tiers
        fetch(`${process.env.NEXT_PUBLIC_SITE_URL}/api/pdf/generate`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ mbtiType, tier, orderId }),
        }).catch(() => {})
      }
    }

    return NextResponse.json({ received: true, handled: true, status: newStatus })
  } catch (err) {
    console.error('Unexpected error in payment/webhook:', err)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
