import { NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import childMbtiTypesJa from '../../../../data/CHILD_MBTI_TYPES_JA'
import childMbtiPremiumJa from '../../../../data/CHILD_MBTI_PREMIUM_JA'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

function getSupabase() {
  const cookieStore = cookies()
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() { return cookieStore.getAll() },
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
    const { data: { session } } = await supabase.auth.getSession()

    if (!session) {
      return NextResponse.json({ error: 'ログインが必要です' }, { status: 401 })
    }

    const body = await request.json()
    const { mbtiType, tier, orderId } = body

    // Validate MBTI type
    const validTypes = Object.keys(childMbtiTypesJa)
    if (!mbtiType || !validTypes.includes(mbtiType.toUpperCase())) {
      return NextResponse.json({ error: '無効なMBTIタイプです' }, { status: 400 })
    }

    const validTiers = ['basic', 'premium', 'family']
    if (!tier || !validTiers.includes(tier)) {
      return NextResponse.json({ error: '無効なプランです' }, { status: 400 })
    }

    const type = mbtiType.toUpperCase()
    const freeData = childMbtiTypesJa[type]
    const premiumData = childMbtiPremiumJa[type]

    if (!freeData || !premiumData) {
      return NextResponse.json({ error: 'データが見つかりません' }, { status: 404 })
    }

    // If orderId provided, verify the order belongs to user and is paid
    if (orderId) {
      const { data: order, error: orderError } = await supabase
        .from('orders')
        .select('*')
        .eq('id', orderId)
        .eq('user_id', session.user.id)
        .eq('status', 'paid')
        .single()

      if (orderError || !order) {
        return NextResponse.json({ error: '有効な注文が見つかりません' }, { status: 403 })
      }
    }

    // Dynamic imports to avoid bundler issues with @react-pdf/renderer
    const React = (await import('react')).default
    const { renderToBuffer } = await import('@react-pdf/renderer')
    const { MbtiPdfReport } = await import('../../../../lib/pdf/PdfReportTemplate')

    // Generate PDF
    const pdfBuffer = await renderToBuffer(
      React.createElement(MbtiPdfReport, {
        mbtiType: type,
        freeData,
        premiumData,
        tier,
      })
    )

    // Record download if orderId provided
    if (orderId) {
      await supabase.from('downloads').insert({
        user_id: session.user.id,
        order_id: orderId,
        ip_address: request.headers.get('x-forwarded-for') || 'unknown',
      })
    }

    return new NextResponse(pdfBuffer, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="childmbti-${type}-${tier}-report.pdf"`,
        'Cache-Control': 'no-store',
      },
    })
  } catch (error) {
    console.error('PDF generation error:', error)
    return NextResponse.json(
      { error: 'PDF生成に失敗しました。もう一度お試しください。' },
      { status: 500 }
    )
  }
}
