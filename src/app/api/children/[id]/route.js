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

// GET - Get child detail + all connections
export async function GET(request, { params }) {
  try {
    const supabase = getSupabase()
    const { id } = params

    const { data: { user }, error: userError } = await supabase.auth.getUser()

    if (userError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized: valid session required' },
        { status: 401 }
      )
    }

    const { data: child, error: childError } = await supabase
      .from('children')
      .select(`
        id,
        name,
        mbti_type,
        birth_year,
        avatar_emoji,
        invite_code,
        created_at,
        updated_at,
        connections (
          id,
          relation_type,
          related_name,
          related_mbti,
          related_user_id,
          related_child_id,
          status,
          created_at
        )
      `)
      .eq('id', id)
      .eq('user_id', user.id)
      .single()

    if (childError) {
      if (childError.code === 'PGRST116') {
        return NextResponse.json(
          { error: 'Child not found' },
          { status: 404 }
        )
      }
      console.error('Failed to fetch child:', childError)
      return NextResponse.json(
        { error: 'Failed to fetch child' },
        { status: 500 }
      )
    }

    return NextResponse.json({ child })
  } catch (err) {
    console.error('Unexpected error in GET /api/children/[id]:', err)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// PUT - Update child info
export async function PUT(request, { params }) {
  try {
    const supabase = getSupabase()
    const { id } = params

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

    const { name, mbti_type, birth_year, avatar_emoji } = body

    // Build update object with only provided fields
    const updateData = {}
    if (name !== undefined) {
      if (typeof name !== 'string' || name.trim() === '') {
        return NextResponse.json(
          { error: 'name must be a non-empty string' },
          { status: 400 }
        )
      }
      updateData.name = name.trim()
    }
    if (mbti_type !== undefined) updateData.mbti_type = mbti_type.toUpperCase()
    if (birth_year !== undefined) updateData.birth_year = birth_year
    if (avatar_emoji !== undefined) updateData.avatar_emoji = avatar_emoji

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json(
        { error: 'No fields to update' },
        { status: 400 }
      )
    }

    updateData.updated_at = new Date().toISOString()

    const { data: child, error: updateError } = await supabase
      .from('children')
      .update(updateData)
      .eq('id', id)
      .eq('user_id', user.id)
      .select()
      .single()

    if (updateError) {
      if (updateError.code === 'PGRST116') {
        return NextResponse.json(
          { error: 'Child not found' },
          { status: 404 }
        )
      }
      console.error('Failed to update child:', updateError)
      return NextResponse.json(
        { error: 'Failed to update child' },
        { status: 500 }
      )
    }

    return NextResponse.json({ child })
  } catch (err) {
    console.error('Unexpected error in PUT /api/children/[id]:', err)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// DELETE - Delete child (cascades to connections)
export async function DELETE(request, { params }) {
  try {
    const supabase = getSupabase()
    const { id } = params

    const { data: { user }, error: userError } = await supabase.auth.getUser()

    if (userError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized: valid session required' },
        { status: 401 }
      )
    }

    // Verify ownership before deleting
    const { data: existing, error: fetchError } = await supabase
      .from('children')
      .select('id')
      .eq('id', id)
      .eq('user_id', user.id)
      .maybeSingle()

    if (fetchError) {
      console.error('Failed to verify child ownership:', fetchError)
      return NextResponse.json(
        { error: 'Failed to verify child ownership' },
        { status: 500 }
      )
    }

    if (!existing) {
      return NextResponse.json(
        { error: 'Child not found' },
        { status: 404 }
      )
    }

    const { error: deleteError } = await supabase
      .from('children')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id)

    if (deleteError) {
      console.error('Failed to delete child:', deleteError)
      return NextResponse.json(
        { error: 'Failed to delete child' },
        { status: 500 }
      )
    }

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('Unexpected error in DELETE /api/children/[id]:', err)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
