import { getSupabaseServerClient } from '../../../../lib/supabase/server'
import { NextResponse } from 'next/server'

export async function POST(request) {
  try {
    const supabase = getSupabaseServerClient()

    // Verify authenticated user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json(
        { success: false, error: 'unauthorized' },
        { status: 401 }
      )
    }

    const { tier, mbtiType } = await request.json()

    // Validate tier
    const validTiers = ['basic', 'premium', 'family']
    if (!validTiers.includes(tier)) {
      return NextResponse.json(
        { success: false, error: 'invalid_tier' },
        { status: 400 }
      )
    }

    // Check if already activated - allow upgrade to higher tier
    const { data: profile } = await supabase
      .from('profiles')
      .select('free_trial_activated, free_trial_tier')
      .eq('id', user.id)
      .single()

    const tierOrder = { basic: 1, premium: 2, family: 3 }
    const currentTierLevel = tierOrder[profile?.free_trial_tier] || 0
    const requestedTierLevel = tierOrder[tier] || 0

    if (profile?.free_trial_activated && requestedTierLevel <= currentTierLevel) {
      return NextResponse.json({
        success: true,
        tier: profile.free_trial_tier,
        activatedAt: profile.free_trial_activated_at || new Date().toISOString(),
        message: 'already_activated',
      })
    }

    const now = new Date().toISOString()

    // Upsert profile with trial data
    const { error: upsertError } = await supabase
      .from('profiles')
      .upsert({
        id: user.id,
        free_trial_activated: true,
        free_trial_tier: tier,
        free_trial_activated_at: now,
      }, { onConflict: 'id' })

    if (upsertError) {
      console.error('Trial upsert error:', upsertError)
      return NextResponse.json(
        { success: false, error: 'database_error' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      tier,
      activatedAt: now,
    })
  } catch (err) {
    console.error('Trial activation error:', err)
    return NextResponse.json(
      { success: false, error: 'server_error' },
      { status: 500 }
    )
  }
}
