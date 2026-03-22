import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function GET() {
  const channelId = process.env.LINE_CHANNEL_ID;
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || '').trim();

  if (!channelId || !siteUrl) {
    return NextResponse.json(
      { error: 'LINE login is not configured.' },
      { status: 500 }
    );
  }

  // Generate a random state value for CSRF protection
  const state = crypto.randomUUID();

  // Store state in a short-lived cookie
  const cookieStore = cookies();
  cookieStore.set('line_oauth_state', state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 10, // 10 minutes
    path: '/',
  });

  const redirectUri = `${siteUrl}/api/auth/line/callback`;

  const params = new URLSearchParams({
    response_type: 'code',
    client_id: channelId,
    redirect_uri: redirectUri,
    state: state,
    scope: 'profile openid email',
  });

  const authUrl = `https://access.line.me/oauth2/v2.1/authorize?${params.toString()}`;

  return NextResponse.redirect(authUrl);
}
