import { NextResponse } from 'next/server'
import childMbtiTypesJa from '../../../../data/CHILD_MBTI_TYPES_JA'
import childMbtiPremiumJa from '../../../../data/CHILD_MBTI_PREMIUM_JA'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url)
    const mbtiType = (searchParams.get('type') || 'ENFP').toUpperCase()
    const tier = searchParams.get('tier') || 'family'

    const validTypes = Object.keys(childMbtiTypesJa)
    if (!validTypes.includes(mbtiType)) {
      return NextResponse.json({ error: 'Invalid MBTI type' }, { status: 400 })
    }

    const validTiers = ['basic', 'premium', 'family']
    if (!validTiers.includes(tier)) {
      return NextResponse.json({ error: 'Invalid tier' }, { status: 400 })
    }

    const freeData = childMbtiTypesJa[mbtiType]
    const premiumData = childMbtiPremiumJa[mbtiType]

    if (!freeData || !premiumData) {
      return NextResponse.json({ error: 'Data not found' }, { status: 404 })
    }

    // Dynamic imports to avoid bundler issues with @react-pdf/renderer
    const React = (await import('react')).default
    const { renderToBuffer } = await import('@react-pdf/renderer')
    const { MbtiPdfReport } = await import('../../../../lib/pdf/PdfReportTemplate')

    const pdfBuffer = await renderToBuffer(
      React.createElement(MbtiPdfReport, {
        mbtiType,
        freeData,
        premiumData,
        tier,
      })
    )

    return new NextResponse(pdfBuffer, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="sample-childmbti-${mbtiType}-${tier}.pdf"`,
        'Cache-Control': 'no-store',
      },
    })
  } catch (error) {
    console.error('Sample PDF generation error:', error)
    return NextResponse.json(
      { error: 'PDF generation failed: ' + error.message },
      { status: 500 }
    )
  }
}
