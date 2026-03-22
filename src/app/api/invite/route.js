export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

import { NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'
import { createClient } from '@supabase/supabase-js'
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

function generateInviteCode() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
  let code = ''
  for (let i = 0; i < 8; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return code
}

// POST - Generate/get invite code for a child (protected)
export async function POST(request) {
  try {
    const supabase = getSupabase()

    const { data: { user }, error: userError } = await supabase.auth.getUser()

    if (userError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized: valid session required' },
        { status: 401 }
      )
    }

    let body
    try {
      body = await request.json()
    } catch {
      return NextResponse.json(
        { error: 'Invalid JSON body' },
        { status: 400 }
      )
    }

    const { child_id } = body

    if (!child_id) {
      return NextResponse.json(
        { error: 'child_id is required' },
        { status: 400 }
      )
    }

    // Verify ownership and fetch current invite_code
    const { data: child, error: childError } = await supabase
      .from('children')
      .select('id, name, invite_code')
      .eq('id', child_id)
      .eq('user_id', user.id)
      .maybeSingle()

    if (childError) {
      console.error('Failed to fetch child:', childError)
      return NextResponse.json(
        { error: 'Failed to fetch child' },
        { status: 500 }
      )
    }

    if (!child) {
      return NextResponse.json(
        { error: 'Child not found' },
        { status: 404 }
      )
    }

    // Return existing code if already present
    if (child.invite_code) {
      const inviteUrl = `${process.env.NEXT_PUBLIC_SITE_URL || 'https://jp.childmbti.com'}/invite/${child.invite_code}`
      return NextResponse.json({ invite_code: child.invite_code, inviteUrl })
    }

    // Generate a unique invite_code (retry up to 5 times)
    let inviteCode
    let attempts = 0
    let codeIsUnique = false

    while (!codeIsUnique && attempts < 5) {
      inviteCode = generateInviteCode()
      attempts++

      const { data: existing } = await supabase
        .from('children')
        .select('id')
        .eq('invite_code', inviteCode)
        .maybeSingle()

      if (!existing) {
        codeIsUnique = true
      }
    }

    if (!codeIsUnique) {
      return NextResponse.json(
        { error: 'Failed to generate unique invite code' },
        { status: 500 }
      )
    }

    const { error: updateError } = await supabase
      .from('children')
      .update({ invite_code: inviteCode })
      .eq('id', child_id)
      .eq('user_id', user.id)

    if (updateError) {
      console.error('Failed to save invite code:', updateError)
      return NextResponse.json(
        { error: 'Failed to save invite code' },
        { status: 500 }
      )
    }

    const inviteUrl = `${process.env.NEXT_PUBLIC_SITE_URL || 'https://jp.childmbti.com'}/invite/${inviteCode}`
    return NextResponse.json({ invite_code: inviteCode, inviteUrl })
  } catch (err) {
    console.error('Unexpected error in POST /api/invite:', err)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// GET - Validate invite code and return child info (PUBLIC - no auth required)
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url)
    const code = searchParams.get('code')

    if (!code || typeof code !== 'string' || code.trim() === '') {
      return NextResponse.json(
        { error: 'code query parameter is required' },
        { status: 400 }
      )
    }

    // Use service role client to query across all users (public endpoint)
    const supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY
    )

    const { data: child, error: childError } = await supabaseAdmin
      .from('children')
      .select(`
        id,
        name,
        avatar_emoji,
        mbti_type,
        user_id
      `)
      .eq('invite_code', code.trim())
      .maybeSingle()

    if (childError) {
      console.error('Failed to validate invite code:', childError)
      return NextResponse.json(
        { error: 'Failed to validate invite code' },
        { status: 500 }
      )
    }

    if (!child) {
      return NextResponse.json(
        { error: 'Invalid or expired invite code' },
        { status: 404 }
      )
    }

    // Fetch owner's display name from profiles table (best-effort)
    let ownerDisplayName = null
    const { data: profile } = await supabaseAdmin
      .from('profiles')
      .select('display_name')
      .eq('id', child.user_id)
      .maybeSingle()

    if (profile?.display_name) {
      ownerDisplayName = profile.display_name
    }

    return NextResponse.json({
      valid: true,
      child: {
        name: child.name,
        avatar_emoji: child.avatar_emoji,
        mbti_type: child.mbti_type,
      },
      owner_display_name: ownerDisplayName,
    })
  } catch (err) {
    console.error('Unexpected error in GET /api/invite:', err)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
