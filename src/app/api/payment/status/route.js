export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

import { NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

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

export async function GET(request) {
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

    // Parse query params
    const { searchParams } = new URL(request.url)
    const orderId = searchParams.get('orderId')

    if (!orderId) {
      return NextResponse.json(
        { error: 'orderId query parameter is required' },
        { status: 400 }
      )
    }

    // Fetch order - ensure it belongs to the authenticated user
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .select(`
        id,
        status,
        mbti_type,
        amount,
        paid_at,
        products (
          tier
        )
      `)
      .eq('id', orderId)
      .eq('user_id', user.id)
      .single()

    if (orderError || !order) {
      return NextResponse.json(
        { error: 'Order not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      status: order.status,
      mbtiType: order.mbti_type,
      tier: order.products?.tier || null,
      amount: order.amount,
      paidAt: order.paid_at || null,
    })
  } catch (err) {
    console.error('Unexpected error in payment/status:', err)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
