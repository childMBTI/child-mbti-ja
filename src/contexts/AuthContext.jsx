'use client'

import { createContext, useContext, useState, useEffect } from 'react'
import { getSupabaseBrowserClient } from '../lib/supabase/client'

const AuthContext = createContext(undefined)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  // Safe initialization - avoid crashing entire app tree
  let supabase = null
  try {
    supabase = getSupabaseBrowserClient()
  } catch (error) {
    console.error('Supabase初期化エラー:', error)
  }

  useEffect(() => {
    if (!supabase) {
      setLoading(false)
      return
    }

    // 現在のセッションを取得
    const getSession = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession()
        setUser(session?.user ?? null)
      } catch (error) {
        console.error('セッション取得エラー:', error)
        setUser(null)
      } finally {
        setLoading(false)
      }
    }

    getSession()

    // 認証状態変更リスナー
    let subscription = null
    try {
      const result = supabase.auth.onAuthStateChange(
        (_event, session) => {
          setUser(session?.user ?? null)
          setLoading(false)
        }
      )
      subscription = result?.data?.subscription
    } catch (error) {
      console.error('認証リスナー設定エラー:', error)
    }

    return () => {
      if (subscription) subscription.unsubscribe()
    }
  }, [supabase])

  // Googleログイン
  const signInWithGoogle = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
        queryParams: {
          prompt: 'select_account',
        },
      },
    })
    if (error) throw error
  }

  // LINEログイン (Supabase custom OIDC provider)
  // 使用するには: Supabaseダッシュボード → Authentication → Providers → Custom OIDC で
  // LINE を設定する必要があります (Issuer URL: https://access.line.me)
  const signInWithLine = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'line',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
        scopes: 'profile openid email',
      },
    })
    if (error) throw error
  }

  // メールログイン
  const signInWithEmail = async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })
    if (error) throw error
    return data
  }

  // メール登録
  const signUpWithEmail = async (email, password) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    })
    if (error) throw error
    return data
  }

  // ログアウト
  const signOut = async () => {
    const { error } = await supabase.auth.signOut()
    if (error) throw error
  }

  const value = {
    user,
    loading,
    signInWithGoogle,
    signInWithLine,
    signInWithEmail,
    signUpWithEmail,
    signOut,
    supabase,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
