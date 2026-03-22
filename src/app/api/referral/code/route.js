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

function generateReferralCode() {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789'
  let code = ''
  for (let i = 0; i < 8; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return code
}

export async function GET() {
  try {
    const supabase = getSupabase()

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

    // Fetch user's profile to check for existing referral code
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('referral_code')
      .eq('id', user.id)
      .single()

    if (profileError && profileError.code !== 'PGRST116') {
      console.error('Failed to fetch profile:', profileError)
      return NextResponse.json(
        { error: 'Failed to fetch profile' },
        { status: 500 }
      )
    }

    let referralCode = profile?.referral_code

    // Generate a new code if none exists
    if (!referralCode) {
      // Generate unique code (retry up to 5 times to avoid collisions)
      let attempts = 0
      let codeIsUnique = false

      while (!codeIsUnique && attempts < 5) {
        referralCode = generateReferralCode()
        attempts++

        const { data: existing } = await supabase
          .from('profiles')
          .select('id')
          .eq('referral_code', referralCode)
          .maybeSingle()

        if (!existing) {
          codeIsUnique = true
        }
      }

      if (!codeIsUnique) {
        return NextResponse.json(
          { error: 'Failed to generate unique referral code' },
          { status: 500 }
        )
      }

      // Update profile with new code
      const { error: updateError } = await supabase
        .from('profiles')
        .upsert({ id: user.id, referral_code: referralCode })

      if (updateError) {
        console.error('Failed to update referral code:', updateError)
        return NextResponse.json(
          { error: 'Failed to save referral code' },
          { status: 500 }
        )
      }
    }

    const shareUrl = `https://jp.childmbti.com/referral/${referralCode}`

    return NextResponse.json({ code: referralCode, shareUrl })
  } catch (err) {
    console.error('Unexpected error in referral/code:', err)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
