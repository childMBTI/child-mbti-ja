export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

import { NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { createSession } from '@/lib/komoju/client'

function getSupabase() {
  const cookieStore = cookies()
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch (e) {}
        },
      },
    }
  )
}

export async function POST(request) {
  try {
    const supabase = getSupabase()

    // Verify authenticated session
    const {
      data: { session },
      error: sessionError,
    } = await supabase.auth.getSession()

    if (sessionError || !session) {
      return NextResponse.json(
        { error: 'Unauthorized: valid session required' },
        { status: 401 }
      )
    }

    const user = session.user

    // Parse request body
    let body
    try {
      body = await request.json()
    } catch {
      return NextResponse.json(
        { error: 'Invalid JSON body' },
        { status: 400 }
      )
    }

    const { productSlug, mbtiType, useReferralCredit, connectionId } = body

    if (!productSlug) {
      return NextResponse.json(
        { error: 'productSlug is required' },
        { status: 400 }
      )
    }

    if (!mbtiType) {
      return NextResponse.json(
        { error: 'mbtiType is required' },
        { status: 400 }
      )
    }

    // Validate connectionId when purchasing a relationship report
    if (productSlug === 'relationship-report' && !connectionId) {
      return NextResponse.json(
        { error: 'connectionId is required for relationship-report' },
        { status: 400 }
      )
    }

    // Look up product in Supabase
    const { data: product, error: productError } = await supabase
      .from('products')
      .select('id, slug, name, price, tier, active')
      .eq('slug', productSlug)
      .eq('active', true)
      .single()

    if (productError || !product) {
      return NextResponse.json(
        { error: 'Product not found or inactive' },
        { status: 404 }
      )
    }

    // Calculate referral credit discount
    let creditUsed = 0
    if (useReferralCredit) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('referral_credit')
        .eq('id', user.id)
        .single()

      if (profile && profile.referral_credit > 0) {
        // Cannot exceed order amount
        creditUsed = Math.min(profile.referral_credit, product.price)
      }
    }

    const finalAmount = product.price - creditUsed

    // Create order record in Supabase (pending status)
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .insert({
        user_id: user.id,
        product_id: product.id,
        mbti_type: mbtiType,
        status: 'pending',
        amount: finalAmount,
        discount: creditUsed,
        referral_credit_used: creditUsed,
        komoju_session_id: null,
      })
      .select('id')
      .single()

    if (orderError || !order) {
      console.error('Failed to create order:', orderError)
      return NextResponse.json(
        { error: 'Failed to create order' },
        { status: 500 }
      )
    }

    const orderId = order.id
    const returnUrl = `${process.env.NEXT_PUBLIC_SITE_URL}/dashboard?order=${orderId}`

    // Create KOMOJU session
    let komojuSession
    try {
      komojuSession = await createSession({
        amount: finalAmount,
        currency: 'JPY',
        customerEmail: user.email,
        paymentMethods: ['credit_card', 'paypay', 'konbini'],
        returnUrl,
        metadata: {
          orderId,
          userId: user.id,
          tier: product.tier,
          ...(connectionId ? { connectionId } : {}),
        },
      })
    } catch (komojuError) {
      console.error('KOMOJU session creation failed:', komojuError)

      // Clean up the pending order if KOMOJU fails
      await supabase.from('orders').delete().eq('id', orderId)

      return NextResponse.json(
        { error: 'Failed to create payment session' },
        { status: 502 }
      )
    }

    // Update order with KOMOJU session ID
    await supabase
      .from('orders')
      .update({ komoju_session_id: komojuSession.id })
      .eq('id', orderId)

    return NextResponse.json({
      sessionUrl: komojuSession.session_url,
      orderId,
      creditUsed,
      finalAmount,
      ...(connectionId ? { connectionId } : {}),
    })
  } catch (err) {
    console.error('Unexpected error in payment/create:', err)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
