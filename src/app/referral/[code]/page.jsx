'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

export default function ReferralLandingPage({ params }) {
  const { code } = params
  const router = useRouter()
  const [status, setStatus] = useState('loading') // 'loading' | 'valid' | 'invalid'
  const [referrerName, setReferrerName] = useState('')

  useEffect(() => {
    if (!code) {
      setStatus('invalid')
      return
    }

    const validate = async () => {
      try {
        const res = await fetch(`/api/referral/validate?code=${encodeURIComponent(code)}`)
        const data = await res.json()

        if (data.valid) {
          setReferrerName(data.referrerName || 'お友達')
          // Store the referral code in localStorage for later use
          localStorage.setItem('childmbti_referral_code', code)
          setStatus('valid')
        } else {
          setStatus('invalid')
        }
      } catch (err) {
        console.error('Referral validation error:', err)
        setStatus('invalid')
      }
    }

    validate()
  }, [code])

  if (status === 'loading') {
    return (
      <div className="loading-screen">
        <div className="loading-orb"></div>
        <p className="loading-text">招待を確認中...</p>
        <style jsx>{`
          .loading-screen {
            min-height: 100vh;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 20px;
            font-family: 'Helvetica Neue', 'Hiragino Kaku Gothic ProN', 'Meiryo', sans-serif;
          }
          .loading-orb {
            width: 56px;
            height: 56px;
            border: 3px solid rgba(255, 255, 255, 0.3);
            border-top: 3px solid white;
            border-radius: 50%;
            animation: spin 0.9s linear infinite;
          }
          .loading-text {
            color: rgba(255, 255, 255, 0.85);
            font-size: 16px;
            font-weight: 500;
            letter-spacing: 0.05em;
          }
          @keyframes spin {
            to { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    )
  }

  if (status === 'invalid') {
    return (
      <div className="page-root">
        <div className="bg-decoration" aria-hidden="true">
          <div className="bg-circle bg-circle-1"></div>
          <div className="bg-circle bg-circle-2"></div>
          <div className="bg-circle bg-circle-3"></div>
        </div>

        <div className="container">
          <div className="card error-card">
            <div className="error-icon">🔍</div>
            <h1 className="error-title">招待リンクが見つかりません</h1>
            <p className="error-desc">
              このリンクは無効か、有効期限が切れています。<br />
              正しいリンクをご確認ください。
            </p>
            <button
              onClick={() => router.push('/')}
              className="btn-home"
            >
              ホームへ戻る
            </button>
          </div>
        </div>

        <style jsx>{`
          .page-root {
            min-height: 100vh;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 24px;
            position: relative;
            overflow: hidden;
            font-family: 'Helvetica Neue', 'Hiragino Kaku Gothic ProN', 'Meiryo', sans-serif;
          }
          .bg-decoration {
            position: absolute;
            inset: 0;
            pointer-events: none;
          }
          .bg-circle {
            position: absolute;
            border-radius: 50%;
            background: rgba(255, 255, 255, 0.08);
          }
          .bg-circle-1 {
            width: 400px;
            height: 400px;
            top: -100px;
            right: -100px;
          }
          .bg-circle-2 {
            width: 300px;
            height: 300px;
            bottom: -80px;
            left: -80px;
          }
          .bg-circle-3 {
            width: 200px;
            height: 200px;
            top: 40%;
            left: 5%;
            background: rgba(255, 255, 255, 0.05);
          }
          .container {
            position: relative;
            z-index: 1;
            width: 100%;
            max-width: 480px;
          }
          .card {
            background: rgba(255, 255, 255, 0.15);
            backdrop-filter: blur(20px);
            border: 1px solid rgba(255, 255, 255, 0.25);
            border-radius: 28px;
            padding: 48px 40px;
            text-align: center;
          }
          .error-icon {
            font-size: 64px;
            margin-bottom: 20px;
          }
          .error-title {
            font-size: 22px;
            font-weight: 800;
            color: white;
            margin: 0 0 16px;
            letter-spacing: -0.02em;
          }
          .error-desc {
            font-size: 15px;
            color: rgba(255, 255, 255, 0.75);
            line-height: 1.7;
            margin: 0 0 32px;
          }
          .btn-home {
            background: white;
            color: #764ba2;
            border: none;
            padding: 16px 36px;
            border-radius: 14px;
            font-size: 16px;
            font-weight: 700;
            cursor: pointer;
            transition: all 0.25s ease;
            box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
          }
          .btn-home:hover {
            transform: translateY(-3px);
            box-shadow: 0 12px 32px rgba(0, 0, 0, 0.2);
          }
        `}</style>
      </div>
    )
  }

  return (
    <div className="page-root">
      <div className="bg-decoration" aria-hidden="true">
        <div className="bg-circle bg-circle-1"></div>
        <div className="bg-circle bg-circle-2"></div>
        <div className="bg-circle bg-circle-3"></div>
        <div className="floating-stars">
          <span className="star star-1">⭐</span>
          <span className="star star-2">✨</span>
          <span className="star star-3">🌟</span>
          <span className="star star-4">⭐</span>
          <span className="star star-5">✨</span>
        </div>
      </div>

      <div className="container">
        <div className="logo-area">
          <div className="logo-badge">🌟 こどもMBTI</div>
        </div>

        <div className="card">
          <div className="gift-icon">🎁</div>

          <div className="invite-banner">
            <span className="invite-label">招待からのご参加</span>
          </div>

          <h1 className="headline">
            <span className="referrer-name">{referrerName}</span>さんからの招待で、<br />
            お子さまの性格タイプを発見しよう！
          </h1>

          <p className="description">
            こどもMBTIは6〜16歳のお子さまの性格タイプを楽しく発見できる無料テストです。
            学習スタイルや友達との関係についての新しい発見があるかもしれません！
          </p>

          <div className="perks-grid">
            <div className="perk-card">
              <span className="perk-emoji">🧩</span>
              <span className="perk-label">楽しい質問</span>
              <span className="perk-sub">24問でわかる</span>
            </div>
            <div className="perk-card">
              <span className="perk-emoji">🎯</span>
              <span className="perk-label">16タイプ診断</span>
              <span className="perk-sub">詳しい結果</span>
            </div>
            <div className="perk-card">
              <span className="perk-emoji">🆓</span>
              <span className="perk-label">完全無料</span>
              <span className="perk-sub">登録不要</span>
            </div>
          </div>

          <button
            onClick={() => router.push('/survey')}
            className="btn-cta"
          >
            <span className="btn-icon">🚀</span>
            今すぐテストを始める
            <span className="btn-arrow">→</span>
          </button>

          <p className="note">
            ※ 無料でお試しいただけます。クレジットカード不要。
          </p>
        </div>

        <div className="footer-links">
          <button onClick={() => router.push('/')} className="link-btn">
            ホームページを見る
          </button>
        </div>
      </div>

      <style jsx>{`
        .page-root {
          min-height: 100vh;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 24px;
          position: relative;
          overflow: hidden;
          font-family: 'Helvetica Neue', 'Hiragino Kaku Gothic ProN', 'Meiryo', sans-serif;
        }

        /* Background decorations */
        .bg-decoration {
          position: absolute;
          inset: 0;
          pointer-events: none;
          overflow: hidden;
        }

        .bg-circle {
          position: absolute;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.08);
        }

        .bg-circle-1 {
          width: 500px;
          height: 500px;
          top: -150px;
          right: -150px;
        }

        .bg-circle-2 {
          width: 350px;
          height: 350px;
          bottom: -100px;
          left: -100px;
        }

        .bg-circle-3 {
          width: 250px;
          height: 250px;
          top: 50%;
          left: 8%;
          background: rgba(255, 255, 255, 0.05);
        }

        .floating-stars {
          position: absolute;
          inset: 0;
        }

        .star {
          position: absolute;
          font-size: 20px;
          animation: floatStar 4s ease-in-out infinite;
          opacity: 0.6;
        }

        .star-1 { top: 10%; left: 8%; animation-delay: 0s; }
        .star-2 { top: 20%; right: 10%; animation-delay: 0.8s; }
        .star-3 { top: 60%; right: 6%; animation-delay: 1.6s; }
        .star-4 { bottom: 20%; left: 12%; animation-delay: 2.4s; }
        .star-5 { bottom: 35%; right: 15%; animation-delay: 3.2s; }

        @keyframes floatStar {
          0%, 100% { transform: translateY(0) rotate(0deg); }
          50% { transform: translateY(-12px) rotate(10deg); }
        }

        /* Layout */
        .container {
          position: relative;
          z-index: 1;
          width: 100%;
          max-width: 520px;
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .logo-area {
          display: flex;
          justify-content: center;
        }

        .logo-badge {
          background: rgba(255, 255, 255, 0.2);
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255, 255, 255, 0.35);
          color: white;
          font-size: 16px;
          font-weight: 800;
          padding: 10px 24px;
          border-radius: 50px;
          letter-spacing: 0.02em;
        }

        /* Main card */
        .card {
          background: rgba(255, 255, 255, 0.18);
          backdrop-filter: blur(24px);
          border: 1px solid rgba(255, 255, 255, 0.3);
          border-radius: 32px;
          padding: 48px 40px;
          text-align: center;
          animation: slideUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards;
          box-shadow: 0 24px 64px rgba(0, 0, 0, 0.15);
        }

        @keyframes slideUp {
          from { opacity: 0; transform: translateY(24px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .gift-icon {
          font-size: 72px;
          line-height: 1;
          margin-bottom: 16px;
          filter: drop-shadow(0 8px 20px rgba(255, 255, 255, 0.3));
          animation: giftBounce 2s ease-in-out infinite;
        }

        @keyframes giftBounce {
          0%, 100% { transform: scale(1) rotate(-3deg); }
          50% { transform: scale(1.06) rotate(3deg); }
        }

        .invite-banner {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          background: rgba(255, 255, 255, 0.2);
          border: 1px solid rgba(255, 255, 255, 0.35);
          border-radius: 50px;
          padding: 6px 18px;
          margin-bottom: 20px;
        }

        .invite-label {
          font-size: 13px;
          font-weight: 700;
          color: white;
          letter-spacing: 0.04em;
        }

        .headline {
          font-size: clamp(1.3rem, 4vw, 1.65rem);
          font-weight: 800;
          color: white;
          margin: 0 0 16px;
          line-height: 1.5;
          letter-spacing: -0.02em;
          text-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        }

        .referrer-name {
          background: linear-gradient(90deg, #ffd700, #ffed8a);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          font-size: 110%;
        }

        .description {
          font-size: 14px;
          color: rgba(255, 255, 255, 0.82);
          line-height: 1.75;
          margin: 0 0 28px;
        }

        /* Perks grid */
        .perks-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 12px;
          margin-bottom: 32px;
        }

        .perk-card {
          background: rgba(255, 255, 255, 0.12);
          border: 1px solid rgba(255, 255, 255, 0.2);
          border-radius: 16px;
          padding: 16px 8px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 6px;
          transition: all 0.2s ease;
        }

        .perk-card:hover {
          background: rgba(255, 255, 255, 0.2);
          transform: translateY(-3px);
        }

        .perk-emoji {
          font-size: 28px;
          line-height: 1;
        }

        .perk-label {
          font-size: 13px;
          font-weight: 700;
          color: white;
          letter-spacing: -0.01em;
        }

        .perk-sub {
          font-size: 11px;
          color: rgba(255, 255, 255, 0.65);
          font-weight: 500;
        }

        /* CTA Button */
        .btn-cta {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          background: white;
          color: #764ba2;
          border: none;
          padding: 18px 36px;
          border-radius: 16px;
          font-size: 17px;
          font-weight: 800;
          cursor: pointer;
          width: 100%;
          justify-content: center;
          transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
          box-shadow: 0 8px 28px rgba(0, 0, 0, 0.2);
          letter-spacing: -0.01em;
          margin-bottom: 16px;
        }

        .btn-cta:hover {
          transform: translateY(-4px) scale(1.02);
          box-shadow: 0 16px 40px rgba(0, 0, 0, 0.25);
        }

        .btn-icon {
          font-size: 20px;
        }

        .btn-arrow {
          font-size: 18px;
          transition: transform 0.2s ease;
        }

        .btn-cta:hover .btn-arrow {
          transform: translateX(4px);
        }

        .note {
          font-size: 12px;
          color: rgba(255, 255, 255, 0.55);
          margin: 0;
        }

        /* Footer */
        .footer-links {
          display: flex;
          justify-content: center;
          gap: 24px;
        }

        .link-btn {
          background: none;
          border: none;
          color: rgba(255, 255, 255, 0.65);
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          padding: 8px 4px;
          transition: color 0.2s ease;
          text-decoration: underline;
          text-underline-offset: 3px;
        }

        .link-btn:hover {
          color: white;
        }

        /* Responsive */
        @media (max-width: 480px) {
          .card {
            padding: 36px 24px;
          }

          .perks-grid {
            gap: 8px;
          }

          .perk-card {
            padding: 14px 6px;
          }

          .perk-label {
            font-size: 12px;
          }

          .btn-cta {
            font-size: 15px;
            padding: 16px 24px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .star,
          .gift-icon,
          .perk-card {
            animation: none;
          }
        }
      `}</style>
    </div>
  )
}
