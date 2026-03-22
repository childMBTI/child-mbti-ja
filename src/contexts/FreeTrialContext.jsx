'use client'

import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { useAuth } from './AuthContext'

const FreeTrialContext = createContext(undefined)

const STORAGE_KEY = 'free-trial-active'

export function FreeTrialProvider({ children }) {
  const { user, supabase } = useAuth()
  const [trialData, setTrialData] = useState(null)
  const [loading, setLoading] = useState(true)

  // Load trial status from localStorage + Supabase
  useEffect(() => {
    const loadTrialStatus = async () => {
      // 1. Check localStorage first (instant)
      try {
        const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null')
        if (stored?.tier) {
          setTrialData(stored)
        }
      } catch {}

      // 2. If logged in, check Supabase (authoritative)
      if (user && supabase) {
        try {
          const { data } = await supabase
            .from('profiles')
            .select('free_trial_activated, free_trial_tier, free_trial_activated_at')
            .eq('id', user.id)
            .single()

          if (data?.free_trial_activated) {
            const serverData = {
              tier: data.free_trial_tier,
              activatedAt: data.free_trial_activated_at,
            }
            setTrialData(serverData)
            localStorage.setItem(STORAGE_KEY, JSON.stringify(serverData))
          }
        } catch (err) {
          // profiles table may not have trial columns yet - graceful fallback
          console.warn('Trial status check failed:', err.message)
        }
      }

      setLoading(false)
    }

    loadTrialStatus()
  }, [user, supabase])

  const activateTrial = useCallback(async (tier, mbtiType) => {
    if (!user) return { success: false, error: 'login_required' }

    try {
      const res = await fetch('/api/trial/activate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tier, mbtiType }),
      })

      const result = await res.json()

      if (result.success) {
        const data = {
          tier: result.tier,
          activatedAt: result.activatedAt,
        }
        setTrialData(data)
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
        return { success: true }
      }

      return { success: false, error: result.error }
    } catch (err) {
      console.error('Trial activation error:', err)
      return { success: false, error: 'network_error' }
    }
  }, [user])

  const trialActive = !!trialData?.tier
  const trialTier = trialData?.tier || null

  // Check if a specific content tier is unlocked by trial
  const isTierUnlocked = useCallback((requiredTier) => {
    if (!trialTier) return false
    const tierOrder = { basic: 1, premium: 2, family: 3 }
    return (tierOrder[trialTier] || 0) >= (tierOrder[requiredTier] || 0)
  }, [trialTier])

  return (
    <FreeTrialContext.Provider value={{
      trialActive,
      trialTier,
      trialData,
      loading,
      activateTrial,
      isTierUnlocked,
    }}>
      {children}
    </FreeTrialContext.Provider>
  )
}

export function useFreeTrial() {
  const context = useContext(FreeTrialContext)
  if (context === undefined) {
    throw new Error('useFreeTrial must be used within a FreeTrialProvider')
  }
  return context
}
