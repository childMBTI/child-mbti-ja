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

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url)
    const code = searchParams.get('code')

    if (!code) {
      return NextResponse.json({ valid: false }, { status: 400 })
    }

    const supabase = getSupabase()

    const { data: profile, error } = await supabase
      .from('profiles')
      .select('id, referral_code')
      .eq('referral_code', code.toLowerCase())
      .maybeSingle()

    if (error) {
      console.error('Failed to look up referral code:', error)
      return NextResponse.json({ valid: false }, { status: 500 })
    }

    if (!profile) {
      return NextResponse.json({ valid: false })
    }

    // Try to get the user's display name from auth.users via the profile
    // We use the user's email prefix or metadata name as the referrer name
    const { data: authUser } = await supabase.auth.admin
      ? null
      : { data: null }

    // Since we can't access auth.admin without service role, derive name from profile
    // The referrer name will be fetched from user metadata if available
    // Fallback: use a friendly generic name
    let referrerName = 'お友達'

    // Try to get name from user metadata via a server-side approach
    // Since profiles table may have display info, check for common name columns
    const { data: fullProfile } = await supabase
      .from('profiles')
      .select('*')
      .eq('referral_code', code.toLowerCase())
      .maybeSingle()

    if (fullProfile) {
      // Check common name fields that may exist in the profiles table
      referrerName =
        fullProfile.full_name ||
        fullProfile.display_name ||
        fullProfile.name ||
        fullProfile.username ||
        'お友達'
    }

    return NextResponse.json({ valid: true, referrerName })
  } catch (err) {
    console.error('Unexpected error in referral/validate:', err)
    return NextResponse.json({ valid: false }, { status: 500 })
  }
}
