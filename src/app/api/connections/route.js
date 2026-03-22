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

// GET - List connections for a specific child (query param: childId)
export async function GET(request) {
  try {
    const supabase = getSupabase()

    const { data: { user }, error: userError } = await supabase.auth.getUser()

    if (userError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized: valid session required' },
        { status: 401 }
      )
    }

    const { searchParams } = new URL(request.url)
    const childId = searchParams.get('childId')

    if (!childId) {
      return NextResponse.json(
        { error: 'childId query parameter is required' },
        { status: 400 }
      )
    }

    // Verify the child belongs to the current user
    const { data: child, error: childError } = await supabase
      .from('children')
      .select('id')
      .eq('id', childId)
      .eq('user_id', user.id)
      .maybeSingle()

    if (childError) {
      console.error('Failed to verify child ownership:', childError)
      return NextResponse.json(
        { error: 'Failed to verify child ownership' },
        { status: 500 }
      )
    }

    if (!child) {
      return NextResponse.json(
        { error: 'Child not found' },
        { status: 404 }
      )
    }

    const { data: connections, error: connectionsError } = await supabase
      .from('connections')
      .select(`
        id,
        child_id,
        relation_type,
        related_name,
        related_mbti,
        related_user_id,
        related_child_id,
        status,
        created_at
      `)
      .eq('child_id', childId)
      .neq('status', 'removed')
      .order('created_at', { ascending: false })

    if (connectionsError) {
      console.error('Failed to fetch connections:', connectionsError)
      return NextResponse.json(
        { error: 'Failed to fetch connections' },
        { status: 500 }
      )
    }

    return NextResponse.json(connections || [])
  } catch (err) {
    console.error('Unexpected error in GET /api/connections:', err)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// POST - Create a new connection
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

    const { childId, child_id, relation, relation_type, name: connName, related_name, mbtiType, related_mbti, related_user_id, related_child_id } = body
    const finalChildId = childId || child_id
    const finalRelationType = relation || relation_type
    const finalRelatedName = connName || related_name
    const finalRelatedMbti = mbtiType || related_mbti

    if (!finalChildId) {
      return NextResponse.json(
        { error: 'childId is required' },
        { status: 400 }
      )
    }

    if (!finalRelationType || typeof finalRelationType !== 'string') {
      return NextResponse.json(
        { error: 'relation is required' },
        { status: 400 }
      )
    }

    if (!finalRelatedName || typeof finalRelatedName !== 'string' || finalRelatedName.trim() === '') {
      return NextResponse.json(
        { error: 'name is required' },
        { status: 400 }
      )
    }

    if (!finalRelatedMbti || typeof finalRelatedMbti !== 'string') {
      return NextResponse.json(
        { error: 'mbtiType is required' },
        { status: 400 }
      )
    }

    // Verify the child belongs to the current user
    const { data: child, error: childError } = await supabase
      .from('children')
      .select('id')
      .eq('id', finalChildId)
      .eq('user_id', user.id)
      .maybeSingle()

    if (childError) {
      console.error('Failed to verify child ownership:', childError)
      return NextResponse.json(
        { error: 'Failed to verify child ownership' },
        { status: 500 }
      )
    }

    if (!child) {
      return NextResponse.json(
        { error: 'Child not found' },
        { status: 404 }
      )
    }

    const { data: connection, error: insertError } = await supabase
      .from('connections')
      .insert({
        child_id: finalChildId,
        relation_type: finalRelationType,
        related_name: finalRelatedName.trim(),
        related_mbti: finalRelatedMbti.toUpperCase(),
        related_user_id: related_user_id || null,
        related_child_id: related_child_id || null,
        status: 'active',
      })
      .select()
      .single()

    if (insertError) {
      console.error('Failed to create connection:', insertError)
      return NextResponse.json(
        { error: 'Failed to create connection' },
        { status: 500 }
      )
    }

    return NextResponse.json(connection, { status: 201 })
  } catch (err) {
    console.error('Unexpected error in POST /api/connections:', err)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
