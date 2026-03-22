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

// POST - Accept invitation after completing MBTI test
export async function POST(request) {
  try {
    let body
    try {
      body = await request.json()
    } catch {
      return NextResponse.json(
        { error: 'Invalid JSON body' },
        { status: 400 }
      )
    }

    const { invite_code, related_name, related_mbti, relation_type } = body

    if (!invite_code || typeof invite_code !== 'string' || invite_code.trim() === '') {
      return NextResponse.json(
        { error: 'invite_code is required' },
        { status: 400 }
      )
    }

    if (!related_name || typeof related_name !== 'string' || related_name.trim() === '') {
      return NextResponse.json(
        { error: 'related_name is required' },
        { status: 400 }
      )
    }

    if (!related_mbti || typeof related_mbti !== 'string') {
      return NextResponse.json(
        { error: 'related_mbti is required' },
        { status: 400 }
      )
    }

    if (!relation_type || typeof relation_type !== 'string') {
      return NextResponse.json(
        { error: 'relation_type is required' },
        { status: 400 }
      )
    }

    // Use service role client to look up the invite code across all users
    const supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY
    )

    const { data: child, error: childError } = await supabaseAdmin
      .from('children')
      .select('id, name, mbti_type, user_id')
      .eq('invite_code', invite_code.trim())
      .maybeSingle()

    if (childError) {
      console.error('Failed to look up invite code:', childError)
      return NextResponse.json(
        { error: 'Failed to look up invite code' },
        { status: 500 }
      )
    }

    if (!child) {
      return NextResponse.json(
        { error: 'Invalid or expired invite code' },
        { status: 404 }
      )
    }

    // Optionally link the authenticated user if a session exists
    let relatedUserId = null
    const supabase = getSupabase()
    const { data: { user } } = await supabase.auth.getUser()
    if (user) {
      relatedUserId = user.id
    }

    // Create the connection record using admin client (bypasses RLS for cross-user write)
    const { data: connection, error: insertError } = await supabaseAdmin
      .from('connections')
      .insert({
        child_id: child.id,
        relation_type,
        related_name: related_name.trim(),
        related_mbti: related_mbti.toUpperCase(),
        related_user_id: relatedUserId,
        related_child_id: null,
        status: 'active',
      })
      .select()
      .single()

    if (insertError) {
      console.error('Failed to create connection from invite:', insertError)
      return NextResponse.json(
        { error: 'Failed to create connection' },
        { status: 500 }
      )
    }

    return NextResponse.json(
      {
        success: true,
        connection,
        child: {
          name: child.name,
          mbti_type: child.mbti_type,
        },
      },
      { status: 201 }
    )
  } catch (err) {
    console.error('Unexpected error in POST /api/invite/accept:', err)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
