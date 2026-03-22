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

// Helper: verify connection ownership via child's user_id
async function verifyConnectionOwnership(supabase, connectionId, userId) {
  const { data, error } = await supabase
    .from('connections')
    .select(`
      id,
      child_id,
      children!inner (
        user_id
      )
    `)
    .eq('id', connectionId)
    .eq('children.user_id', userId)
    .maybeSingle()

  return { data, error }
}

// PUT - Update connection (name, mbti, relation_type)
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

    const { related_name, related_mbti, relation_type } = body

    // Build update object with only provided fields
    const updateData = {}
    if (related_name !== undefined) {
      if (typeof related_name !== 'string' || related_name.trim() === '') {
        return NextResponse.json(
          { error: 'related_name must be a non-empty string' },
          { status: 400 }
        )
      }
      updateData.related_name = related_name.trim()
    }
    if (related_mbti !== undefined) updateData.related_mbti = related_mbti.toUpperCase()
    if (relation_type !== undefined) updateData.relation_type = relation_type

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json(
        { error: 'No fields to update' },
        { status: 400 }
      )
    }

    // Verify the connection belongs to a child owned by the current user
    const { data: existing, error: ownershipError } = await verifyConnectionOwnership(supabase, id, user.id)

    if (ownershipError) {
      console.error('Failed to verify connection ownership:', ownershipError)
      return NextResponse.json(
        { error: 'Failed to verify connection ownership' },
        { status: 500 }
      )
    }

    if (!existing) {
      return NextResponse.json(
        { error: 'Connection not found' },
        { status: 404 }
      )
    }

    const { data: connection, error: updateError } = await supabase
      .from('connections')
      .update(updateData)
      .eq('id', id)
      .select()
      .single()

    if (updateError) {
      console.error('Failed to update connection:', updateError)
      return NextResponse.json(
        { error: 'Failed to update connection' },
        { status: 500 }
      )
    }

    return NextResponse.json({ connection })
  } catch (err) {
    console.error('Unexpected error in PUT /api/connections/[id]:', err)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// DELETE - Remove connection (set status to 'removed')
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

    // Verify the connection belongs to a child owned by the current user
    const { data: existing, error: ownershipError } = await verifyConnectionOwnership(supabase, id, user.id)

    if (ownershipError) {
      console.error('Failed to verify connection ownership:', ownershipError)
      return NextResponse.json(
        { error: 'Failed to verify connection ownership' },
        { status: 500 }
      )
    }

    if (!existing) {
      return NextResponse.json(
        { error: 'Connection not found' },
        { status: 404 }
      )
    }

    const { error: updateError } = await supabase
      .from('connections')
      .update({ status: 'removed' })
      .eq('id', id)

    if (updateError) {
      console.error('Failed to remove connection:', updateError)
      return NextResponse.json(
        { error: 'Failed to remove connection' },
        { status: 500 }
      )
    }

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('Unexpected error in DELETE /api/connections/[id]:', err)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
