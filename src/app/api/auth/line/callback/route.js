import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { createClient } from '@supabase/supabase-js';

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  }
);

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get('code');
  const state = searchParams.get('state');
  const errorParam = searchParams.get('error');

  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || '').trim();

  // Handle LINE returning an error (e.g. user cancelled)
  if (errorParam) {
    const desc = searchParams.get('error_description') || errorParam;
    return NextResponse.redirect(
      `${siteUrl}/login?error=${encodeURIComponent(desc)}`
    );
  }

  if (!code || !state) {
    return NextResponse.redirect(
      `${siteUrl}/login?error=${encodeURIComponent('無効なコールバックパラメーターです。')}`
    );
  }

  // Verify CSRF state
  const cookieStore = cookies();
  const savedState = cookieStore.get('line_oauth_state')?.value;

  if (!savedState || savedState !== state) {
    return NextResponse.redirect(
      `${siteUrl}/login?error=${encodeURIComponent('セキュリティ検証に失敗しました。もう一度お試しください。')}`
    );
  }

  // Clear the state cookie
  cookieStore.delete('line_oauth_state');

  const channelId = process.env.LINE_CHANNEL_ID;
  const channelSecret = process.env.LINE_CHANNEL_SECRET;
  const redirectUri = `${siteUrl}/api/auth/line/callback`;

  // Exchange authorization code for access token
  let tokenData;
  try {
    const tokenRes = await fetch('https://api.line.me/oauth2/v2.1/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        code: code,
        redirect_uri: redirectUri,
        client_id: channelId,
        client_secret: channelSecret,
      }).toString(),
    });

    if (!tokenRes.ok) {
      const errText = await tokenRes.text();
      console.error('LINE token exchange failed:', errText);
      return NextResponse.redirect(
        `${siteUrl}/login?error=${encodeURIComponent('LINEトークンの取得に失敗しました。')}`
      );
    }

    tokenData = await tokenRes.json();
  } catch (err) {
    console.error('LINE token fetch error:', err);
    return NextResponse.redirect(
      `${siteUrl}/login?error=${encodeURIComponent('LINEログインに失敗しました。もう一度お試しください。')}`
    );
  }

  const accessToken = tokenData.access_token;

  // Get LINE user profile
  let lineProfile;
  try {
    const profileRes = await fetch('https://api.line.me/v2/profile', {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    if (!profileRes.ok) {
      console.error('LINE profile fetch failed:', await profileRes.text());
      return NextResponse.redirect(
        `${siteUrl}/login?error=${encodeURIComponent('LINEプロフィールの取得に失敗しました。')}`
      );
    }

    lineProfile = await profileRes.json();
  } catch (err) {
    console.error('LINE profile fetch error:', err);
    return NextResponse.redirect(
      `${siteUrl}/login?error=${encodeURIComponent('LINEログインに失敗しました。もう一度お試しください。')}`
    );
  }

  const lineUserId = lineProfile.userId;
  // LINE email is provided via id_token if scope includes email, otherwise use synthetic
  let userEmail = `line_${lineUserId}@line.childmbti.com`;

  // Try to extract email from id_token if available
  if (tokenData.id_token) {
    try {
      // id_token is a JWT – decode the payload (we only need email, no signature verification needed here
      // because we already validated via LINE's token endpoint)
      const payloadBase64 = tokenData.id_token.split('.')[1];
      const payloadJson = Buffer.from(payloadBase64, 'base64').toString('utf-8');
      const payload = JSON.parse(payloadJson);
      if (payload.email) {
        userEmail = payload.email;
      }
    } catch (err) {
      // Non-critical; fall back to synthetic email
      console.warn('Failed to parse id_token for email:', err);
    }
  }

  // Find or create Supabase user
  let supabaseUser;
  try {
    // Search for existing user with this LINE user ID
    const { data: listData, error: listError } = await supabaseAdmin.auth.admin.listUsers({
      perPage: 1000,
    });

    if (listError) {
      console.error('Supabase listUsers error:', listError);
      return NextResponse.redirect(
        `${siteUrl}/login?error=${encodeURIComponent('ユーザー情報の取得に失敗しました。')}`
      );
    }

    const existingUser = listData.users.find(
      (u) => u.user_metadata?.line_user_id === lineUserId
    );

    if (existingUser) {
      supabaseUser = existingUser;
    } else {
      // Create a new Supabase user for this LINE account
      const { data: newUserData, error: createError } = await supabaseAdmin.auth.admin.createUser({
        email: userEmail,
        email_confirm: true,
        user_metadata: {
          line_user_id: lineUserId,
          full_name: lineProfile.displayName,
          avatar_url: lineProfile.pictureUrl || null,
          provider: 'line',
        },
      });

      if (createError) {
        // If email collision (user registered with same email via another provider), find that user
        if (createError.message?.includes('already been registered') || createError.code === 'email_exists') {
          const collisionUser = listData.users.find((u) => u.email === userEmail);
          if (collisionUser) {
            // Attach LINE metadata to the existing user
            await supabaseAdmin.auth.admin.updateUserById(collisionUser.id, {
              user_metadata: {
                ...collisionUser.user_metadata,
                line_user_id: lineUserId,
                avatar_url: lineProfile.pictureUrl || collisionUser.user_metadata?.avatar_url,
                provider: 'line',
              },
            });
            supabaseUser = collisionUser;
          } else {
            console.error('Supabase createUser error:', createError);
            return NextResponse.redirect(
              `${siteUrl}/login?error=${encodeURIComponent('アカウントの作成に失敗しました。')}`
            );
          }
        } else {
          console.error('Supabase createUser error:', createError);
          return NextResponse.redirect(
            `${siteUrl}/login?error=${encodeURIComponent('アカウントの作成に失敗しました。')}`
          );
        }
      } else {
        supabaseUser = newUserData.user;
      }
    }
  } catch (err) {
    console.error('Supabase user find/create error:', err);
    return NextResponse.redirect(
      `${siteUrl}/login?error=${encodeURIComponent('LINEログインに失敗しました。もう一度お試しください。')}`
    );
  }

  // Generate a magic link token to establish a Supabase session in the browser
  try {
    const { data: linkData, error: linkError } = await supabaseAdmin.auth.admin.generateLink({
      type: 'magiclink',
      email: supabaseUser.email,
    });

    if (linkError || !linkData?.properties?.hashed_token) {
      console.error('generateLink error:', linkError);
      return NextResponse.redirect(
        `${siteUrl}/login?error=${encodeURIComponent('ログインリンクの生成に失敗しました。')}`
      );
    }

    const hashedToken = linkData.properties.hashed_token;

    // Redirect to Supabase auth confirm endpoint which will set the session cookies
    // and then redirect to /dashboard
    const verifyUrl = `${siteUrl}/auth/callback?token_hash=${hashedToken}&type=magiclink&next=/dashboard`;
    return NextResponse.redirect(verifyUrl);
  } catch (err) {
    console.error('generateLink error:', err);
    return NextResponse.redirect(
      `${siteUrl}/login?error=${encodeURIComponent('LINEログインに失敗しました。もう一度お試しください。')}`
    );
  }
}
