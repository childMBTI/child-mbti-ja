import { NextResponse } from 'next/server'
import { createSupabaseMiddlewareClient } from './lib/supabase/middleware'

export async function middleware(request) {
  const { supabase, response } = createSupabaseMiddlewareClient(request)

  // Supabaseセッションリフレッシュ（認証Cookieの更新）
  const { data: { session } } = await supabase.auth.getSession()

  // 日本語版 - 言語Cookie設定
  response.cookies.set('language', 'ja', {
    httpOnly: false,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 30
  })

  // 保護ルート: ログイン必須ページ（サンプルPDFは除外）
  const protectedPaths = ['/dashboard', '/api/pdf/generate']
  const isProtectedPath = protectedPaths.some(path =>
    request.nextUrl.pathname.startsWith(path)
  )

  if (isProtectedPath && !session) {
    const loginUrl = new URL('/login', request.url)
    loginUrl.searchParams.set('redirect', request.nextUrl.pathname)
    return NextResponse.redirect(loginUrl)
  }

  return response
}

export const config = {
  matcher: '/((?!_next/static|_next/image|favicon.ico|api/payment/webhook).*)',
}
