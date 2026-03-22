'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '../../contexts/AuthContext';
import { trackLogin, trackSignUp } from '../../lib/analytics';

function LoginPageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { signInWithGoogle, signInWithLine, signInWithEmail, signUpWithEmail, user, loading } = useAuth();

  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isLineLoading, setIsLineLoading] = useState(false);
  const lineEnabled = process.env.NEXT_PUBLIC_LINE_LOGIN_ENABLED === 'true';

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted && !loading && user) {
      const redirectTo = searchParams.get('redirect') || '/dashboard';
      router.push(redirectTo);
    }
  }, [user, loading, mounted, router, searchParams]);

  const getRedirectTarget = () => {
    return searchParams.get('redirect') || '/dashboard';
  };

  const handleGoogleLogin = async () => {
    setError('');
    setIsGoogleLoading(true);
    try {
      trackLogin('google');
      await signInWithGoogle();
    } catch (err) {
      setError('Googleログインに失敗しました。もう一度お試しください。');
      setIsGoogleLoading(false);
    }
  };

  const handleLineLogin = async () => {
    setError('');
    setIsLineLoading(true);
    try {
      trackLogin('line');
      window.location.href = '/api/auth/line';
    } catch (err) {
      setError('LINEログインに失敗しました。もう一度お試しください。');
      setIsLineLoading(false);
    }
  };

  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');

    if (!email) {
      setError('メールアドレスを入力してください。');
      return;
    }
    if (!password) {
      setError('パスワードを入力してください。');
      return;
    }
    if (isRegister) {
      if (password.length < 8) {
        setError('パスワードは8文字以上で設定してください。');
        return;
      }
      if (password !== confirmPassword) {
        setError('パスワードが一致しません。確認してください。');
        return;
      }
    }

    setIsSubmitting(true);
    try {
      if (isRegister) {
        const data = await signUpWithEmail(email, password);
        if (data?.user && !data.session) {
          trackSignUp('email');
          setSuccessMessage('確認メールを送信しました。メールボックスをご確認ください。');
          setEmail('');
          setPassword('');
          setConfirmPassword('');
        } else if (data?.session) {
          trackSignUp('email');
          router.push(getRedirectTarget());
        }
      } else {
        await signInWithEmail(email, password);
        trackLogin('email');
        router.push(getRedirectTarget());
      }
    } catch (err) {
      const msg = err?.message || '';
      if (msg.includes('Invalid login credentials') || msg.includes('invalid_credentials')) {
        setError('メールアドレスまたはパスワードが正しくありません。');
      } else if (msg.includes('Email not confirmed')) {
        setError('メールアドレスの確認が完了していません。確認メールをご確認ください。');
      } else if (msg.includes('User already registered') || msg.includes('already registered')) {
        setError('このメールアドレスはすでに登録されています。ログインしてください。');
      } else if (msg.includes('Password should be at least')) {
        setError('パスワードは8文字以上で設定してください。');
      } else if (msg.includes('Unable to validate email address')) {
        setError('有効なメールアドレスを入力してください。');
      } else {
        setError('エラーが発生しました。しばらくしてからもう一度お試しください。');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleMode = () => {
    setIsRegister((prev) => !prev);
    setError('');
    setSuccessMessage('');
    setPassword('');
    setConfirmPassword('');
  };

  if (!mounted || loading) {
    return (
      <div className="page-loading">
        <div className="loading-ring">
          <div></div><div></div><div></div><div></div>
        </div>
        <style jsx>{`
          .page-loading {
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          }
          .loading-ring {
            display: inline-block;
            position: relative;
            width: 64px;
            height: 64px;
          }
          .loading-ring div {
            box-sizing: border-box;
            display: block;
            position: absolute;
            width: 48px;
            height: 48px;
            margin: 8px;
            border: 4px solid rgba(255,255,255,0.8);
            border-radius: 50%;
            animation: ring 1.2s cubic-bezier(0.5, 0, 0.5, 1) infinite;
            border-color: rgba(255,255,255,0.8) transparent transparent transparent;
          }
          .loading-ring div:nth-child(1) { animation-delay: -0.45s; }
          .loading-ring div:nth-child(2) { animation-delay: -0.3s; }
          .loading-ring div:nth-child(3) { animation-delay: -0.15s; }
          @keyframes ring {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  return (
    <div className="login-page">
      {/* Background decorative elements */}
      <div className="bg-orb bg-orb-1"></div>
      <div className="bg-orb bg-orb-2"></div>
      <div className="bg-orb bg-orb-3"></div>

      <main className="login-main">
        <div className="login-card">

          {/* Logo & Header */}
          <div className="card-header">
            <div className="logo-mark">
              <svg width="36" height="36" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <circle cx="18" cy="18" r="18" fill="url(#logoGrad)"/>
                <text x="18" y="24" textAnchor="middle" fontSize="18" fill="white" fontWeight="bold" fontFamily="serif">心</text>
                <defs>
                  <linearGradient id="logoGrad" x1="0" y1="0" x2="36" y2="36" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#a78bfa"/>
                    <stop offset="100%" stopColor="#7c3aed"/>
                  </linearGradient>
                </defs>
              </svg>
            </div>
            <h1 className="brand-name">こどもMBTI</h1>
            <p className="brand-tagline">お子様の性格タイプを発見</p>
          </div>

          {/* Mode Title */}
          <div className="mode-indicator">
            <h2 className="mode-title">
              {isRegister ? '新規アカウント登録' : 'ログイン'}
            </h2>
          </div>

          {/* Error Message */}
          {error && (
            <div className="alert alert-error" role="alert">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <circle cx="12" cy="12" r="10"/>
                <line x1="12" y1="8" x2="12" y2="12"/>
                <line x1="12" y1="16" x2="12.01" y2="16"/>
              </svg>
              <span>{error}</span>
            </div>
          )}

          {/* Success Message */}
          {successMessage && (
            <div className="alert alert-success" role="status">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <polyline points="20 6 9 17 4 12"/>
              </svg>
              <span>{successMessage}</span>
            </div>
          )}

          {/* Google Login Button */}
          <button
            className="btn-google"
            onClick={handleGoogleLogin}
            disabled={isGoogleLoading || isSubmitting}
            type="button"
            aria-label="Googleでログイン"
          >
            {isGoogleLoading ? (
              <span className="btn-spinner" aria-hidden="true"></span>
            ) : (
              <svg className="google-icon" width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
                <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
                <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
                <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
                <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
                <path fill="none" d="M0 0h48v48H0z"/>
              </svg>
            )}
            <span>{isGoogleLoading ? 'ログイン中...' : 'Googleでログイン'}</span>
          </button>

          {/* Divider */}
          <div className="divider">
            <span className="divider-line"></span>
            <span className="divider-text">または</span>
            <span className="divider-line"></span>
          </div>

          {/* Email / Password Form */}
          <form className="email-form" onSubmit={handleEmailSubmit} noValidate>
            <div className="form-group">
              <label className="form-label" htmlFor="email">
                メールアドレス
              </label>
              <div className="input-wrapper">
                <svg className="input-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                  <polyline points="22,6 12,13 2,6"/>
                </svg>
                <input
                  id="email"
                  className="form-input"
                  type="email"
                  placeholder="example@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                  disabled={isSubmitting || isGoogleLoading}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="password">
                パスワード
                {!isRegister && (
                  <span className="label-hint">（8文字以上）</span>
                )}
              </label>
              <div className="input-wrapper">
                <svg className="input-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                  <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                </svg>
                <input
                  id="password"
                  className="form-input form-input-padded"
                  type={showPassword ? 'text' : 'password'}
                  placeholder={isRegister ? '8文字以上のパスワード' : 'パスワードを入力'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete={isRegister ? 'new-password' : 'current-password'}
                  required
                  disabled={isSubmitting || isGoogleLoading}
                />
                <button
                  type="button"
                  className="toggle-password"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'パスワードを隠す' : 'パスワードを表示'}
                >
                  {showPassword ? (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
                      <line x1="1" y1="1" x2="23" y2="23"/>
                    </svg>
                  ) : (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                      <circle cx="12" cy="12" r="3"/>
                    </svg>
                  )}
                </button>
              </div>
            </div>

            {isRegister && (
              <div className="form-group">
                <label className="form-label" htmlFor="confirmPassword">
                  パスワード（確認）
                </label>
                <div className="input-wrapper">
                  <svg className="input-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                  </svg>
                  <input
                    id="confirmPassword"
                    className="form-input"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="もう一度パスワードを入力"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    autoComplete="new-password"
                    required
                    disabled={isSubmitting || isGoogleLoading}
                  />
                </div>
              </div>
            )}

            <button
              className="btn-submit"
              type="submit"
              disabled={isSubmitting || isGoogleLoading}
            >
              {isSubmitting ? (
                <>
                  <span className="btn-spinner btn-spinner-white" aria-hidden="true"></span>
                  <span>{isRegister ? '登録中...' : 'ログイン中...'}</span>
                </>
              ) : (
                <span>{isRegister ? 'アカウントを作成' : 'メールでログイン'}</span>
              )}
            </button>
          </form>

          {/* Toggle Register/Login */}
          <div className="toggle-mode">
            <button
              type="button"
              className="toggle-link"
              onClick={handleToggleMode}
              disabled={isSubmitting || isGoogleLoading}
            >
              {isRegister
                ? 'すでにアカウントをお持ちの方'
                : 'アカウントをお持ちでない方はこちら'}
            </button>
          </div>

          {/* LINE Login Button */}
          <div className="line-section">
            {!lineEnabled && <div className="line-coming-soon-badge">近日公開</div>}
            <button
              className={`btn-line${lineEnabled ? ' btn-line-enabled' : ''}`}
              type="button"
              disabled={!lineEnabled || isLineLoading}
              aria-disabled={!lineEnabled}
              title={lineEnabled ? 'LINEでログイン' : '近日公開予定'}
              onClick={lineEnabled ? handleLineLogin : undefined}
            >
              {isLineLoading ? (
                <span className="btn-spinner btn-spinner-white" aria-hidden="true"></span>
              ) : (
                <svg className="line-icon" width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M19.365 9.863c.349 0 .63.285.63.631 0 .345-.281.63-.63.63H17.61v1.125h1.755c.349 0 .63.283.63.63 0 .344-.281.629-.63.629h-2.386c-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.627-.63h2.386c.349 0 .63.285.63.63 0 .349-.281.63-.63.63H17.61v1.125h1.755zm-3.855 3.016c0 .27-.174.51-.432.596-.064.021-.133.031-.199.031-.211 0-.391-.09-.51-.25l-2.443-3.317v2.94c0 .344-.279.629-.631.629-.346 0-.626-.285-.626-.629V8.108c0-.27.173-.51.43-.595.06-.023.136-.033.194-.033.195 0 .375.104.495.254l2.462 3.33V8.108c0-.345.282-.63.63-.63.345 0 .63.285.63.63v4.771zm-5.741 0c0 .344-.282.629-.631.629-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.627-.63.349 0 .631.285.631.63v4.771zm-2.466.629H4.917c-.345 0-.63-.285-.63-.629V8.108c0-.345.285-.63.63-.63.348 0 .63.285.63.63v4.141h1.756c.348 0 .629.283.629.63 0 .344-.281.629-.629.629M24 10.314C24 4.943 18.615.572 12 .572S0 4.943 0 10.314c0 4.811 4.27 8.842 10.035 9.608.391.082.923.258 1.058.59.12.301.079.766.038 1.08l-.164 1.02c-.045.301-.24 1.186 1.049.645 1.291-.539 6.916-4.078 9.436-6.975C23.176 14.393 24 12.458 24 10.314"/>
                </svg>
              )}
              <span>{isLineLoading ? 'ログイン中...' : lineEnabled ? 'LINEでログイン' : 'LINEでログイン（近日公開）'}</span>
            </button>
          </div>

          {/* Footer Note */}
          <div className="card-footer">
            <p className="footer-note">
              ログインなしでも無料テストは受けられます
            </p>
            <a href="/" className="footer-link">
              テストを始める →
            </a>
          </div>
        </div>
      </main>

      <style jsx>{`
        /* ===== PAGE SHELL ===== */
        .login-page {
          min-height: 100vh;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 24px 16px;
          position: relative;
          overflow: hidden;
          font-family: 'Hiragino Kaku Gothic ProN', 'Hiragino Sans', 'Noto Sans JP', 'Yu Gothic', sans-serif;
        }

        /* Decorative background orbs */
        .bg-orb {
          position: absolute;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.06);
          pointer-events: none;
          animation: orbFloat 8s ease-in-out infinite;
        }
        .bg-orb-1 {
          width: 400px;
          height: 400px;
          top: -120px;
          right: -100px;
          animation-delay: 0s;
        }
        .bg-orb-2 {
          width: 280px;
          height: 280px;
          bottom: -80px;
          left: -60px;
          animation-delay: 3s;
        }
        .bg-orb-3 {
          width: 180px;
          height: 180px;
          top: 50%;
          left: 10%;
          animation-delay: 6s;
        }
        @keyframes orbFloat {
          0%, 100% { transform: translateY(0px) scale(1); }
          50% { transform: translateY(-24px) scale(1.04); }
        }

        /* ===== MAIN CONTAINER ===== */
        .login-main {
          width: 100%;
          max-width: 440px;
          position: relative;
          z-index: 10;
          animation: cardReveal 0.6s cubic-bezier(0.16, 1, 0.3, 1) both;
        }
        @keyframes cardReveal {
          from {
            opacity: 0;
            transform: translateY(32px) scale(0.97);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        /* ===== CARD ===== */
        .login-card {
          background: rgba(255, 255, 255, 0.97);
          border-radius: 28px;
          padding: 40px 36px 36px;
          box-shadow:
            0 32px 80px rgba(30, 10, 60, 0.28),
            0 0 0 1px rgba(255, 255, 255, 0.2) inset;
          backdrop-filter: blur(20px);
        }

        /* ===== HEADER ===== */
        .card-header {
          text-align: center;
          margin-bottom: 28px;
        }
        .logo-mark {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 56px;
          height: 56px;
          border-radius: 16px;
          background: linear-gradient(135deg, #667eea, #764ba2);
          box-shadow: 0 8px 24px rgba(102, 126, 234, 0.4);
          margin-bottom: 12px;
        }
        .brand-name {
          font-size: 26px;
          font-weight: 800;
          background: linear-gradient(135deg, #667eea, #764ba2);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          margin: 0 0 6px 0;
          letter-spacing: -0.5px;
        }
        .brand-tagline {
          font-size: 14px;
          color: #8B6BAE;
          margin: 0;
          font-weight: 500;
          letter-spacing: 0.3px;
        }

        /* ===== MODE TITLE ===== */
        .mode-indicator {
          margin-bottom: 20px;
        }
        .mode-title {
          font-size: 18px;
          font-weight: 700;
          color: #2D1B4E;
          margin: 0;
          text-align: center;
        }

        /* ===== ALERTS ===== */
        .alert {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          padding: 12px 16px;
          border-radius: 12px;
          font-size: 13.5px;
          line-height: 1.5;
          margin-bottom: 18px;
          animation: alertSlide 0.3s ease both;
        }
        @keyframes alertSlide {
          from { opacity: 0; transform: translateY(-6px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .alert svg { flex-shrink: 0; margin-top: 1px; }
        .alert-error {
          background: #FFF1F2;
          border: 1px solid #FECDD3;
          color: #BE123C;
        }
        .alert-success {
          background: #F0FDF4;
          border: 1px solid #BBF7D0;
          color: #15803D;
        }

        /* ===== GOOGLE BUTTON ===== */
        .btn-google {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          padding: 14px 20px;
          background: #ffffff;
          border: 2px solid #E5E7EB;
          border-radius: 14px;
          font-size: 15px;
          font-weight: 700;
          color: #1F2937;
          cursor: pointer;
          transition: all 0.2s ease;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
          margin-bottom: 20px;
          font-family: inherit;
        }
        .btn-google:hover:not(:disabled) {
          border-color: #667eea;
          box-shadow: 0 4px 16px rgba(102, 126, 234, 0.2);
          transform: translateY(-1px);
          background: #FAFAFE;
        }
        .btn-google:active:not(:disabled) {
          transform: translateY(0);
        }
        .btn-google:disabled {
          opacity: 0.65;
          cursor: not-allowed;
        }
        .google-icon {
          flex-shrink: 0;
        }

        /* ===== DIVIDER ===== */
        .divider {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 20px;
        }
        .divider-line {
          flex: 1;
          height: 1px;
          background: #E5E7EB;
        }
        .divider-text {
          font-size: 13px;
          color: #9CA3AF;
          font-weight: 500;
          white-space: nowrap;
        }

        /* ===== EMAIL FORM ===== */
        .email-form {
          display: flex;
          flex-direction: column;
          gap: 16px;
          margin-bottom: 16px;
        }
        .form-group {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .form-label {
          font-size: 13px;
          font-weight: 700;
          color: #4B3B6B;
          display: flex;
          align-items: center;
          gap: 6px;
        }
        .label-hint {
          font-size: 11px;
          font-weight: 400;
          color: #9CA3AF;
        }
        .input-wrapper {
          position: relative;
          display: flex;
          align-items: center;
        }
        .input-icon {
          position: absolute;
          left: 14px;
          color: #9CA3AF;
          pointer-events: none;
          flex-shrink: 0;
        }
        .form-input {
          width: 100%;
          padding: 13px 14px 13px 44px;
          background: #F8F7FF;
          border: 2px solid #E8E4F0;
          border-radius: 12px;
          font-size: 15px;
          color: #1F2937;
          transition: all 0.2s ease;
          outline: none;
          font-family: inherit;
          box-sizing: border-box;
        }
        .form-input-padded {
          padding-right: 46px;
        }
        .form-input::placeholder {
          color: #C4B8D8;
        }
        .form-input:focus {
          border-color: #667eea;
          background: #ffffff;
          box-shadow: 0 0 0 4px rgba(102, 126, 234, 0.12);
        }
        .form-input:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }
        .toggle-password {
          position: absolute;
          right: 14px;
          background: none;
          border: none;
          cursor: pointer;
          color: #9CA3AF;
          display: flex;
          align-items: center;
          padding: 4px;
          transition: color 0.2s ease;
        }
        .toggle-password:hover {
          color: #667eea;
        }

        /* ===== SUBMIT BUTTON ===== */
        .btn-submit {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          padding: 15px 20px;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          border: none;
          border-radius: 14px;
          font-size: 16px;
          font-weight: 700;
          color: #ffffff;
          cursor: pointer;
          transition: all 0.2s ease;
          box-shadow: 0 6px 20px rgba(102, 126, 234, 0.4);
          font-family: inherit;
          margin-top: 4px;
        }
        .btn-submit:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 10px 28px rgba(102, 126, 234, 0.5);
        }
        .btn-submit:active:not(:disabled) {
          transform: translateY(0);
        }
        .btn-submit:disabled {
          opacity: 0.65;
          cursor: not-allowed;
        }

        /* ===== SPINNERS ===== */
        .btn-spinner {
          display: inline-block;
          width: 18px;
          height: 18px;
          border: 2.5px solid rgba(102, 126, 234, 0.3);
          border-top-color: #667eea;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
          flex-shrink: 0;
        }
        .btn-spinner-white {
          border-color: rgba(255, 255, 255, 0.3);
          border-top-color: #ffffff;
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        /* ===== TOGGLE MODE ===== */
        .toggle-mode {
          text-align: center;
          margin-bottom: 20px;
        }
        .toggle-link {
          background: none;
          border: none;
          cursor: pointer;
          color: #667eea;
          font-size: 13.5px;
          font-weight: 600;
          padding: 6px 4px;
          transition: color 0.2s ease;
          font-family: inherit;
          text-decoration: underline;
          text-decoration-color: transparent;
          transition: color 0.2s ease, text-decoration-color 0.2s ease;
        }
        .toggle-link:hover:not(:disabled) {
          color: #764ba2;
          text-decoration-color: #764ba2;
        }
        .toggle-link:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        /* ===== LINE SECTION ===== */
        .line-section {
          position: relative;
          margin-bottom: 24px;
        }
        .line-coming-soon-badge {
          position: absolute;
          top: -10px;
          right: 16px;
          background: linear-gradient(135deg, #F59E0B, #D97706);
          color: white;
          font-size: 10px;
          font-weight: 800;
          padding: 3px 10px;
          border-radius: 20px;
          z-index: 2;
          letter-spacing: 0.5px;
          box-shadow: 0 2px 8px rgba(245, 158, 11, 0.4);
        }
        .btn-line {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          padding: 13px 20px;
          background: #E8F5E9;
          border: 2px dashed #A5D6A7;
          border-radius: 14px;
          font-size: 14.5px;
          font-weight: 600;
          color: #81A882;
          cursor: not-allowed;
          opacity: 0.65;
          font-family: inherit;
          transition: all 0.2s ease;
        }
        .btn-line-enabled {
          background: #06C755;
          border: 2px solid #06C755;
          color: #ffffff;
          cursor: pointer;
          opacity: 1;
          box-shadow: 0 6px 20px rgba(6, 199, 85, 0.35);
        }
        .btn-line-enabled:hover:not(:disabled) {
          background: #05b84e;
          border-color: #05b84e;
          transform: translateY(-1px);
          box-shadow: 0 10px 28px rgba(6, 199, 85, 0.45);
        }
        .btn-line-enabled:active:not(:disabled) {
          transform: translateY(0);
        }
        .btn-line-enabled:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }
        .line-icon {
          flex-shrink: 0;
        }

        /* ===== CARD FOOTER ===== */
        .card-footer {
          text-align: center;
          padding-top: 20px;
          border-top: 1px solid #F0ECF8;
        }
        .footer-note {
          font-size: 13px;
          color: #9CA3AF;
          margin: 0 0 6px 0;
          line-height: 1.5;
        }
        .footer-link {
          font-size: 14px;
          font-weight: 700;
          color: #667eea;
          text-decoration: none;
          transition: color 0.2s ease;
        }
        .footer-link:hover {
          color: #764ba2;
        }

        /* ===== RESPONSIVE ===== */
        @media (max-width: 480px) {
          .login-card {
            padding: 32px 24px 28px;
            border-radius: 24px;
          }
          .brand-name {
            font-size: 22px;
          }
          .btn-google,
          .btn-submit {
            font-size: 14px;
            padding: 13px 16px;
          }
          .form-input {
            font-size: 16px; /* prevent iOS zoom */
          }
        }

        @media (max-width: 360px) {
          .login-page {
            padding: 16px 12px;
          }
          .login-card {
            padding: 28px 18px 24px;
          }
        }

        /* ===== REDUCED MOTION ===== */
        @media (prefers-reduced-motion: reduce) {
          .bg-orb,
          .btn-google,
          .btn-submit,
          .form-input,
          .login-main {
            animation: none;
            transition: none;
          }
        }
      `}</style>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        <div style={{
          width: 48,
          height: 48,
          border: '4px solid rgba(255,255,255,0.3)',
          borderTopColor: 'white',
          borderRadius: '50%',
          animation: 'spin 0.8s linear infinite'
        }}></div>
      </div>
    }>
      <LoginPageInner />
    </Suspense>
  );
}
