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

function generateInviteCode() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
  let code = ''
  for (let i = 0; i < 8; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return code
}

// GET - List current user's children (with their connections count)
export async function GET() {
  try {
    const supabase = getSupabase()

    const { data: { user }, error: userError } = await supabase.auth.getUser()

    if (userError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized: valid session required' },
        { status: 401 }
      )
    }

    const { data: children, error: childrenError } = await supabase
      .from('children')
      .select('id, name, mbti_type, birth_year, avatar_emoji, invite_code, created_at, updated_at')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    if (childrenError) {
      console.error('Failed to fetch children:', childrenError)
      return NextResponse.json(
        { error: 'Failed to fetch children: ' + childrenError.message },
        { status: 500 }
      )
    }

    const result = children || []

    return NextResponse.json(result)
  } catch (err) {
    console.error('Unexpected error in GET /api/children:', err)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// POST - Create a new child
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

    const { name, mbtiType, mbti_type, birthYear, birth_year, avatar, avatar_emoji } = body
    const finalMbtiType = mbtiType || mbti_type
    const finalBirthYear = birthYear || birth_year
    const finalAvatar = avatar || avatar_emoji

    if (!name || typeof name !== 'string' || name.trim() === '') {
      return NextResponse.json(
        { error: 'name is required' },
        { status: 400 }
      )
    }

    if (!finalMbtiType || typeof finalMbtiType !== 'string') {
      return NextResponse.json(
        { error: 'mbtiType is required' },
        { status: 400 }
      )
    }

    // Generate a unique invite_code (retry up to 5 times to avoid collisions)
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

    const { data: child, error: insertError } = await supabase
      .from('children')
      .insert({
        user_id: user.id,
        name: name.trim(),
        mbti_type: finalMbtiType.toUpperCase(),
        birth_year: finalBirthYear ? parseInt(finalBirthYear) : null,
        avatar_emoji: finalAvatar || null,
        invite_code: inviteCode,
      })
      .select()
      .single()

    if (insertError) {
      console.error('Failed to create child:', insertError)
      return NextResponse.json(
        { error: 'Failed to create child' },
        { status: 500 }
      )
    }

    return NextResponse.json(child, { status: 201 })
  } catch (err) {
    console.error('Unexpected error in POST /api/children:', err)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
