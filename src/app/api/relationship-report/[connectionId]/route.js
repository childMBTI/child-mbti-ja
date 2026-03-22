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

/**
 * GET /api/relationship-report/[connectionId]
 *
 * Returns whether the authenticated user has purchased a relationship report
 * for the given connectionId, and the report data if available.
 *
 * Response:
 *   200 { purchased: false }                        - no report found
 *   200 { purchased: true, report: { ... } }        - report exists
 *   401 { error: '認証が必要です' }                  - not authenticated
 *   400 { error: 'connectionId is required' }       - missing path param
 *   500 { error: 'Internal server error' }          - unexpected failure
 */
export async function GET(request, { params }) {
  try {
    const { connectionId } = params

    if (!connectionId) {
      return NextResponse.json(
        { error: 'connectionId is required' },
        { status: 400 }
      )
    }

    const supabase = getSupabase()

    // Verify authenticated session
    const {
      data: { session },
      error: sessionError,
    } = await supabase.auth.getSession()

    if (sessionError || !session) {
      return NextResponse.json(
        { error: '認証が必要です' },
        { status: 401 }
      )
    }

    const userId = session.user.id

    // Look up relationship report for this user + connection
    const { data, error } = await supabase
      .from('relationship_reports')
      .select('id, connection_id, order_id, child_mbti, related_mbti, relation_type, report_data, created_at')
      .eq('connection_id', connectionId)
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle()

    if (error) {
      console.error('Failed to query relationship_reports:', error)
      return NextResponse.json(
        { error: 'Internal server error' },
        { status: 500 }
      )
    }

    if (!data) {
      return NextResponse.json({ purchased: false })
    }

    return NextResponse.json({ purchased: true, report: data })
  } catch (err) {
    console.error('Unexpected error in relationship-report GET:', err)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
