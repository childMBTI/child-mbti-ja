'use client'

import { useEffect, useState, Suspense } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '../../contexts/AuthContext'

export default function ReferralPage() {
  return (
    <Suspense fallback={
      <div style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%)',
      }} />
    }>
      <ReferralDashboard />
    </Suspense>
  )
}

function ReferralDashboard() {
  const { user, supabase, loading } = useAuth()
  const router = useRouter()

  const [mounted, setMounted] = useState(false)
  const [referralCode, setReferralCode] = useState('')
  const [shareUrl, setShareUrl] = useState('')
  const [codeLoading, setCodeLoading] = useState(true)
  const [statsLoading, setStatsLoading] = useState(true)
  const [recentLoading, setRecentLoading] = useState(true)
  const [copiedCode, setCopiedCode] = useState(false)
  const [copiedUrl, setCopiedUrl] = useState(false)

  const [stats, setStats] = useState({
    totalReferrals: 0,
    successfulConversions: 0,
    totalCreditsEarned: 0,
    currentBalance: 0,
  })
  const [recentReferrals, setRecentReferrals] = useState([])

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login')
    }
  }, [user, loading, router])

  useEffect(() => {
    if (user) {
      fetchReferralCode()
      fetchStats()
      fetchRecentReferrals()
    }
  }, [user, supabase])

  const fetchReferralCode = async () => {
    try {
      setCodeLoading(true)
      const res = await fetch('/api/referral/code')
      if (!res.ok) throw new Error('Failed to fetch referral code')
      const data = await res.json()
      setReferralCode(data.code)
      setShareUrl(data.shareUrl)
    } catch (err) {
      console.error('Error fetching referral code:', err)
    } finally {
      setCodeLoading(false)
    }
  }

  const fetchStats = async () => {
    try {
      setStatsLoading(true)

      // Total referrals count
      const { count: total } = await supabase
        .from('referrals')
        .select('*', { count: 'exact', head: true })
        .eq('referrer_id', user.id)

      // Successful conversions count
      const { count: conversions } = await supabase
        .from('referrals')
        .select('*', { count: 'exact', head: true })
        .eq('referrer_id', user.id)
        .eq('status', 'credited')

      // Total credits earned (sum)
      const { data: creditsData } = await supabase
        .from('referrals')
        .select('credit_amount')
        .eq('referrer_id', user.id)
        .eq('status', 'credited')

      const totalCredits = (creditsData || []).reduce(
        (sum, row) => sum + (row.credit_amount || 0),
        0
      )

      // Current balance from profiles
      const { data: profile } = await supabase
        .from('profiles')
        .select('referral_credit')
        .eq('id', user.id)
        .single()

      setStats({
        totalReferrals: total || 0,
        successfulConversions: conversions || 0,
        totalCreditsEarned: totalCredits,
        currentBalance: profile?.referral_credit || 0,
      })
    } catch (err) {
      console.error('Error fetching referral stats:', err)
    } finally {
      setStatsLoading(false)
    }
  }

  const fetchRecentReferrals = async () => {
    try {
      setRecentLoading(true)
      const { data } = await supabase
        .from('referrals')
        .select('id, status, credit_amount, created_at')
        .eq('referrer_id', user.id)
        .order('created_at', { ascending: false })
        .limit(10)

      setRecentReferrals(data || [])
    } catch (err) {
      console.error('Error fetching recent referrals:', err)
      setRecentReferrals([])
    } finally {
      setRecentLoading(false)
    }
  }

  const copyToClipboard = async (text, type) => {
    try {
      await navigator.clipboard.writeText(text)
      if (type === 'code') {
        setCopiedCode(true)
        setTimeout(() => setCopiedCode(false), 2000)
      } else {
        setCopiedUrl(true)
        setTimeout(() => setCopiedUrl(false), 2000)
      }
    } catch {
      // Fallback for older browsers
      const el = document.createElement('textarea')
      el.value = text
      document.body.appendChild(el)
      el.select()
      document.execCommand('copy')
      document.body.removeChild(el)
      if (type === 'code') {
        setCopiedCode(true)
        setTimeout(() => setCopiedCode(false), 2000)
      } else {
        setCopiedUrl(true)
        setTimeout(() => setCopiedUrl(false), 2000)
      }
    }
  }

  const shareText = `こどもMBTI - お子さまの性格タイプを無料で発見！\nテスト結果から詳しいレポートも！\n${shareUrl}`

  const handleShareLine = () => {
    const url = `https://social-plugins.line.me/lineit/share?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent('こどもMBTI - お子さまの性格タイプを無料で発見！テスト結果から詳しいレポートも！')}`
    window.open(url, '_blank', 'noopener,noreferrer')
  }

  const handleShareTwitter = () => {
    const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}`
    window.open(url, '_blank', 'noopener,noreferrer')
  }

  const handleCopyShare = () => {
    copyToClipboard(shareText, 'url')
  }

  const formatDate = (dateString) => {
    if (!dateString) return ''
    return new Date(dateString).toLocaleDateString('ja-JP', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
  }

  const getStatusLabel = (status) => {
    switch (status) {
      case 'credited': return { label: '完了', color: 'status-success' }
      case 'pending': return { label: '処理中', color: 'status-pending' }
      case 'registered': return { label: '登録済み', color: 'status-registered' }
      default: return { label: status, color: 'status-pending' }
    }
  }

  if (!mounted || loading) {
    return (
      <div className="loading-screen">
        <div className="loading-orb"></div>
        <p className="loading-text">読み込み中...</p>
        <style jsx>{`
          .loading-screen {
            min-height: 100vh;
            background: linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%);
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
          }
          @keyframes spin { to { transform: rotate(360deg); } }
        `}</style>
      </div>
    )
  }

  if (!user) return null

  return (
    <div className="page-root">
      {/* Animated background */}
      <div className="bg-layer" aria-hidden="true">
        <div className="blob blob-1"></div>
        <div className="blob blob-2"></div>
        <div className="blob blob-3"></div>
      </div>

      <div className="page-layout">
        {/* Top nav */}
        <header className="top-nav">
          <button
            onClick={() => router.push('/')}
            className="nav-logo-btn"
            aria-label="ホームへ戻る"
          >
            <span className="logo-icon">🌟</span>
            <span className="logo-text">こどもMBTI</span>
          </button>
          <button
            onClick={() => router.push('/dashboard')}
            className="btn-back"
          >
            ← ダッシュボード
          </button>
        </header>

        <main className="main-content">
          {/* Page header */}
          <div className="page-header">
            <div className="header-icon">🎁</div>
            <div className="header-text">
              <h1 className="page-title">紹介プログラム</h1>
              <p className="page-subtitle">
                お友達を紹介してクレジットを獲得しよう！
              </p>
            </div>
          </div>

          {/* Referral code card */}
          <section className="glass-card code-card">
            <div className="card-header">
              <h2 className="card-title">
                <span className="card-icon">🔑</span>
                あなたの招待コード
              </h2>
            </div>

            <div className="code-section">
              {codeLoading ? (
                <div className="code-skeleton"></div>
              ) : (
                <div className="code-display">
                  <span className="code-text">{referralCode}</span>
                  <button
                    onClick={() => copyToClipboard(referralCode, 'code')}
                    className={`copy-btn ${copiedCode ? 'copied' : ''}`}
                    aria-label="コードをコピー"
                  >
                    {copiedCode ? '✓ コピー済み' : 'コピー'}
                  </button>
                </div>
              )}
            </div>

            <div className="url-section">
              <p className="url-label">シェアリンク</p>
              {codeLoading ? (
                <div className="url-skeleton"></div>
              ) : (
                <div className="url-display">
                  <span className="url-text">{shareUrl}</span>
                  <button
                    onClick={() => copyToClipboard(shareUrl, 'url')}
                    className={`copy-btn copy-btn-sm ${copiedUrl ? 'copied' : ''}`}
                    aria-label="URLをコピー"
                  >
                    {copiedUrl ? '✓' : 'コピー'}
                  </button>
                </div>
              )}
            </div>

            {/* Share buttons */}
            <div className="share-section">
              <p className="share-label">シェアする</p>
              <div className="share-buttons">
                <button onClick={handleShareLine} className="share-btn share-line">
                  <span className="share-btn-icon">💬</span>
                  LINE
                </button>
                <button onClick={handleShareTwitter} className="share-btn share-twitter">
                  <span className="share-btn-icon">🐦</span>
                  Twitter
                </button>
                <button onClick={handleCopyShare} className="share-btn share-copy">
                  <span className="share-btn-icon">📋</span>
                  テキストをコピー
                </button>
              </div>
            </div>
          </section>

          {/* Stats grid */}
          <section className="glass-card stats-card">
            <div className="card-header">
              <h2 className="card-title">
                <span className="card-icon">📊</span>
                紹介の実績
              </h2>
            </div>

            {statsLoading ? (
              <div className="stats-loading">
                <div className="loading-dots">
                  <span></span><span></span><span></span>
                </div>
              </div>
            ) : (
              <div className="stats-grid">
                <div className="stat-item">
                  <span className="stat-emoji">👥</span>
                  <span className="stat-value">{stats.totalReferrals}</span>
                  <span className="stat-label">合計紹介数</span>
                </div>
                <div className="stat-item">
                  <span className="stat-emoji">✅</span>
                  <span className="stat-value">{stats.successfulConversions}</span>
                  <span className="stat-label">成功した紹介</span>
                </div>
                <div className="stat-item">
                  <span className="stat-emoji">💎</span>
                  <span className="stat-value">{stats.totalCreditsEarned}</span>
                  <span className="stat-label">獲得クレジット</span>
                </div>
                <div className="stat-item stat-item-highlight">
                  <span className="stat-emoji">💰</span>
                  <span className="stat-value stat-value-highlight">{stats.currentBalance}</span>
                  <span className="stat-label">現在の残高</span>
                </div>
              </div>
            )}
          </section>

          {/* How it works */}
          <section className="glass-card how-card">
            <div className="card-header">
              <h2 className="card-title">
                <span className="card-icon">💡</span>
                仕組み
              </h2>
            </div>
            <div className="steps-list">
              <div className="step-item">
                <div className="step-number">1</div>
                <div className="step-content">
                  <p className="step-title">リンクをシェア</p>
                  <p className="step-desc">あなた専用の招待リンクをお友達に共有しましょう</p>
                </div>
              </div>
              <div className="step-connector"></div>
              <div className="step-item">
                <div className="step-number">2</div>
                <div className="step-content">
                  <p className="step-title">お友達が登録</p>
                  <p className="step-desc">紹介リンクからお友達がテストを受けて登録</p>
                </div>
              </div>
              <div className="step-connector"></div>
              <div className="step-item">
                <div className="step-number">3</div>
                <div className="step-content">
                  <p className="step-title">クレジット獲得</p>
                  <p className="step-desc">お友達の購入が完了するとクレジットが付与されます</p>
                </div>
              </div>
            </div>
          </section>

          {/* Recent activity */}
          <section className="glass-card activity-card">
            <div className="card-header">
              <h2 className="card-title">
                <span className="card-icon">📋</span>
                最近の紹介活動
              </h2>
            </div>

            {recentLoading ? (
              <div className="stats-loading">
                <div className="loading-dots">
                  <span></span><span></span><span></span>
                </div>
                <p className="loading-label">読み込み中...</p>
              </div>
            ) : recentReferrals.length === 0 ? (
              <div className="empty-state">
                <span className="empty-emoji">🌱</span>
                <p className="empty-title">まだ紹介がありません</p>
                <p className="empty-desc">
                  招待リンクをシェアして、<br />最初の紹介を始めましょう！
                </p>
              </div>
            ) : (
              <ul className="activity-list">
                {recentReferrals.map((referral, idx) => {
                  const { label, color } = getStatusLabel(referral.status)
                  return (
                    <li key={referral.id || idx} className="activity-item">
                      <div className="activity-left">
                        <div className="activity-avatar">👤</div>
                        <div className="activity-info">
                          <span className="activity-title">友達が招待を受け入れました</span>
                          <span className="activity-date">{formatDate(referral.created_at)}</span>
                        </div>
                      </div>
                      <div className="activity-right">
                        {referral.status === 'credited' && referral.credit_amount > 0 && (
                          <span className="credit-badge">+{referral.credit_amount} pt</span>
                        )}
                        <span className={`status-badge ${color}`}>{label}</span>
                      </div>
                    </li>
                  )
                })}
              </ul>
            )}
          </section>

          {/* Back button */}
          <div className="bottom-nav">
            <button onClick={() => router.push('/dashboard')} className="bottom-link">
              ← ダッシュボードへ戻る
            </button>
            <button onClick={() => router.push('/survey')} className="bottom-link bottom-link-accent">
              新しいテストを受ける →
            </button>
          </div>
        </main>
      </div>

      <style jsx>{`
        /* ===== ROOT ===== */
        .page-root {
          min-height: 100vh;
          background: linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%);
          position: relative;
          overflow-x: hidden;
          font-family: 'Helvetica Neue', 'Hiragino Kaku Gothic ProN', 'Meiryo', sans-serif;
        }

        /* ===== BACKGROUND ===== */
        .bg-layer {
          position: fixed;
          inset: 0;
          pointer-events: none;
          z-index: 0;
          overflow: hidden;
        }

        .blob {
          position: absolute;
          border-radius: 50%;
          filter: blur(80px);
          opacity: 0.22;
        }

        .blob-1 {
          width: 600px;
          height: 600px;
          background: radial-gradient(circle, #667eea, #764ba2);
          top: -200px;
          right: -150px;
          animation: blobDrift 18s ease-in-out infinite alternate;
        }

        .blob-2 {
          width: 400px;
          height: 400px;
          background: radial-gradient(circle, #f093fb, #f5576c);
          bottom: 10%;
          left: -100px;
          animation: blobDrift 22s ease-in-out infinite alternate-reverse;
        }

        .blob-3 {
          width: 350px;
          height: 350px;
          background: radial-gradient(circle, #4facfe, #00f2fe);
          top: 45%;
          right: 5%;
          animation: blobDrift 15s ease-in-out infinite alternate;
        }

        @keyframes blobDrift {
          0% { transform: translate(0, 0) scale(1); }
          100% { transform: translate(30px, 40px) scale(1.08); }
        }

        /* ===== LAYOUT ===== */
        .page-layout {
          position: relative;
          z-index: 1;
          min-height: 100vh;
          display: flex;
          flex-direction: column;
        }

        /* ===== TOP NAV ===== */
        .top-nav {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 20px 32px;
          background: rgba(255, 255, 255, 0.04);
          backdrop-filter: blur(16px);
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
          position: sticky;
          top: 0;
          z-index: 50;
        }

        .nav-logo-btn {
          display: flex;
          align-items: center;
          gap: 10px;
          background: none;
          border: none;
          cursor: pointer;
          padding: 8px 12px;
          border-radius: 12px;
          transition: background 0.2s ease;
        }

        .nav-logo-btn:hover {
          background: rgba(255, 255, 255, 0.08);
        }

        .logo-icon {
          font-size: 24px;
        }

        .logo-text {
          font-size: 18px;
          font-weight: 700;
          color: white;
          letter-spacing: -0.02em;
        }

        .btn-back {
          background: rgba(255, 255, 255, 0.08);
          border: 1px solid rgba(255, 255, 255, 0.15);
          color: rgba(255, 255, 255, 0.75);
          padding: 10px 20px;
          border-radius: 10px;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .btn-back:hover {
          background: rgba(255, 255, 255, 0.14);
          color: white;
        }

        /* ===== MAIN ===== */
        .main-content {
          flex: 1;
          max-width: 760px;
          width: 100%;
          margin: 0 auto;
          padding: 40px 24px 80px;
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        /* ===== PAGE HEADER ===== */
        .page-header {
          display: flex;
          align-items: center;
          gap: 20px;
          animation: slideDown 0.5s ease forwards;
        }

        @keyframes slideDown {
          from { opacity: 0; transform: translateY(-16px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .header-icon {
          font-size: 52px;
          line-height: 1;
          filter: drop-shadow(0 4px 16px rgba(167, 139, 250, 0.5));
        }

        .page-title {
          font-size: clamp(1.6rem, 4vw, 2rem);
          font-weight: 800;
          color: white;
          margin: 0 0 6px;
          letter-spacing: -0.03em;
          background: linear-gradient(90deg, #fff 0%, #d8b4fe 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .page-subtitle {
          font-size: 15px;
          color: rgba(255, 255, 255, 0.55);
          margin: 0;
          font-weight: 500;
        }

        /* ===== GLASS CARDS ===== */
        .glass-card {
          background: rgba(255, 255, 255, 0.06);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 24px;
          overflow: hidden;
          animation: slideDown 0.5s ease 0.1s both;
          transition: border-color 0.25s ease;
        }

        .glass-card:hover {
          border-color: rgba(255, 255, 255, 0.16);
        }

        .card-header {
          padding: 22px 28px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
        }

        .card-title {
          font-size: 17px;
          font-weight: 700;
          color: white;
          margin: 0;
          display: flex;
          align-items: center;
          gap: 10px;
          letter-spacing: -0.01em;
        }

        .card-icon {
          font-size: 20px;
        }

        /* ===== CODE SECTION ===== */
        .code-section {
          padding: 24px 28px 16px;
        }

        .code-skeleton {
          height: 56px;
          background: rgba(255, 255, 255, 0.06);
          border-radius: 12px;
          animation: pulse 1.5s ease-in-out infinite;
        }

        @keyframes pulse {
          0%, 100% { opacity: 0.5; }
          50% { opacity: 1; }
        }

        .code-display {
          display: flex;
          align-items: center;
          gap: 12px;
          background: rgba(102, 126, 234, 0.12);
          border: 1px solid rgba(102, 126, 234, 0.3);
          border-radius: 14px;
          padding: 14px 20px;
        }

        .code-text {
          flex: 1;
          font-size: 26px;
          font-weight: 800;
          color: white;
          letter-spacing: 0.12em;
          font-family: 'Courier New', monospace;
          text-transform: uppercase;
        }

        .copy-btn {
          background: rgba(102, 126, 234, 0.25);
          border: 1px solid rgba(102, 126, 234, 0.4);
          color: #a5b4fc;
          padding: 10px 20px;
          border-radius: 10px;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.2s ease;
          white-space: nowrap;
          flex-shrink: 0;
        }

        .copy-btn:hover {
          background: rgba(102, 126, 234, 0.4);
          border-color: rgba(102, 126, 234, 0.6);
        }

        .copy-btn.copied {
          background: rgba(16, 185, 129, 0.2);
          border-color: rgba(16, 185, 129, 0.4);
          color: #6ee7b7;
        }

        .copy-btn-sm {
          padding: 8px 14px;
        }

        /* ===== URL SECTION ===== */
        .url-section {
          padding: 0 28px 20px;
        }

        .url-label {
          font-size: 12px;
          font-weight: 600;
          color: rgba(255, 255, 255, 0.45);
          text-transform: uppercase;
          letter-spacing: 0.07em;
          margin: 0 0 10px;
        }

        .url-skeleton {
          height: 44px;
          background: rgba(255, 255, 255, 0.05);
          border-radius: 10px;
          animation: pulse 1.5s ease-in-out infinite;
        }

        .url-display {
          display: flex;
          align-items: center;
          gap: 10px;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 12px;
          padding: 10px 16px;
        }

        .url-text {
          flex: 1;
          font-size: 13px;
          color: rgba(255, 255, 255, 0.6);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          font-family: 'Courier New', monospace;
        }

        /* ===== SHARE SECTION ===== */
        .share-section {
          padding: 0 28px 28px;
        }

        .share-label {
          font-size: 12px;
          font-weight: 600;
          color: rgba(255, 255, 255, 0.45);
          text-transform: uppercase;
          letter-spacing: 0.07em;
          margin: 0 0 12px;
        }

        .share-buttons {
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
        }

        .share-btn {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 12px 20px;
          border-radius: 12px;
          font-size: 14px;
          font-weight: 700;
          cursor: pointer;
          border: none;
          transition: all 0.2s ease;
          flex: 1;
          min-width: 0;
          justify-content: center;
        }

        .share-btn-icon {
          font-size: 16px;
        }

        .share-line {
          background: linear-gradient(135deg, #00b900, #00a000);
          color: white;
          box-shadow: 0 4px 12px rgba(0, 185, 0, 0.3);
        }

        .share-line:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(0, 185, 0, 0.4);
        }

        .share-twitter {
          background: linear-gradient(135deg, #1da1f2, #0d8fd8);
          color: white;
          box-shadow: 0 4px 12px rgba(29, 161, 242, 0.3);
        }

        .share-twitter:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(29, 161, 242, 0.4);
        }

        .share-copy {
          background: rgba(255, 255, 255, 0.1);
          border: 1px solid rgba(255, 255, 255, 0.2);
          color: rgba(255, 255, 255, 0.8);
        }

        .share-copy:hover {
          background: rgba(255, 255, 255, 0.18);
          color: white;
        }

        /* ===== STATS GRID ===== */
        .stats-loading {
          padding: 40px 28px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;
          color: rgba(255, 255, 255, 0.45);
          font-size: 13px;
        }

        .loading-dots {
          display: flex;
          gap: 8px;
        }

        .loading-dots span {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.4);
          animation: dotPulse 1.2s ease-in-out infinite;
        }

        .loading-dots span:nth-child(2) { animation-delay: 0.2s; }
        .loading-dots span:nth-child(3) { animation-delay: 0.4s; }

        @keyframes dotPulse {
          0%, 80%, 100% { transform: scale(0.7); opacity: 0.4; }
          40% { transform: scale(1); opacity: 1; }
        }

        .loading-label {
          margin: 0;
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 0;
          padding: 0;
        }

        .stat-item {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
          padding: 28px 16px;
          text-align: center;
          border-right: 1px solid rgba(255, 255, 255, 0.06);
          transition: background 0.2s ease;
        }

        .stat-item:last-child {
          border-right: none;
        }

        .stat-item:hover {
          background: rgba(255, 255, 255, 0.04);
        }

        .stat-item-highlight {
          background: rgba(102, 126, 234, 0.08);
        }

        .stat-emoji {
          font-size: 28px;
          line-height: 1;
        }

        .stat-value {
          font-size: 28px;
          font-weight: 800;
          color: white;
          line-height: 1;
          letter-spacing: -0.03em;
        }

        .stat-value-highlight {
          background: linear-gradient(135deg, #a78bfa, #667eea);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .stat-label {
          font-size: 11px;
          color: rgba(255, 255, 255, 0.45);
          font-weight: 500;
          letter-spacing: 0.03em;
        }

        /* ===== HOW IT WORKS ===== */
        .steps-list {
          padding: 24px 28px;
          display: flex;
          flex-direction: column;
          gap: 0;
        }

        .step-item {
          display: flex;
          align-items: flex-start;
          gap: 16px;
        }

        .step-connector {
          width: 2px;
          height: 24px;
          background: rgba(102, 126, 234, 0.3);
          margin-left: 19px;
          border-radius: 1px;
        }

        .step-number {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background: linear-gradient(135deg, #667eea, #764ba2);
          color: white;
          font-size: 16px;
          font-weight: 800;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
        }

        .step-content {
          padding-top: 8px;
          flex: 1;
        }

        .step-title {
          font-size: 15px;
          font-weight: 700;
          color: rgba(255, 255, 255, 0.9);
          margin: 0 0 4px;
        }

        .step-desc {
          font-size: 13px;
          color: rgba(255, 255, 255, 0.5);
          margin: 0;
          line-height: 1.6;
        }

        /* ===== ACTIVITY LIST ===== */
        .empty-state {
          padding: 52px 28px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;
          text-align: center;
        }

        .empty-emoji {
          font-size: 48px;
          line-height: 1;
        }

        .empty-title {
          font-size: 17px;
          font-weight: 700;
          color: rgba(255, 255, 255, 0.8);
          margin: 0;
        }

        .empty-desc {
          font-size: 14px;
          color: rgba(255, 255, 255, 0.45);
          margin: 0;
          line-height: 1.7;
        }

        .activity-list {
          list-style: none;
          margin: 0;
          padding: 12px 16px;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .activity-item {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 14px 16px;
          background: rgba(255, 255, 255, 0.04);
          border: 1px solid rgba(255, 255, 255, 0.07);
          border-radius: 14px;
          transition: all 0.2s ease;
          gap: 12px;
        }

        .activity-item:hover {
          background: rgba(255, 255, 255, 0.07);
          border-color: rgba(255, 255, 255, 0.12);
        }

        .activity-left {
          display: flex;
          align-items: center;
          gap: 14px;
          flex: 1;
          min-width: 0;
        }

        .activity-avatar {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background: rgba(102, 126, 234, 0.2);
          border: 1px solid rgba(102, 126, 234, 0.3);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 18px;
          flex-shrink: 0;
        }

        .activity-info {
          display: flex;
          flex-direction: column;
          gap: 3px;
          min-width: 0;
        }

        .activity-title {
          font-size: 14px;
          font-weight: 600;
          color: rgba(255, 255, 255, 0.85);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .activity-date {
          font-size: 12px;
          color: rgba(255, 255, 255, 0.38);
          font-weight: 500;
        }

        .activity-right {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-shrink: 0;
        }

        .credit-badge {
          font-size: 13px;
          font-weight: 800;
          color: #a78bfa;
          background: rgba(167, 139, 250, 0.12);
          border: 1px solid rgba(167, 139, 250, 0.25);
          padding: 4px 10px;
          border-radius: 8px;
        }

        .status-badge {
          font-size: 11px;
          font-weight: 700;
          padding: 4px 10px;
          border-radius: 8px;
          letter-spacing: 0.02em;
        }

        .status-success {
          background: rgba(16, 185, 129, 0.12);
          border: 1px solid rgba(16, 185, 129, 0.25);
          color: #6ee7b7;
        }

        .status-pending {
          background: rgba(251, 191, 36, 0.12);
          border: 1px solid rgba(251, 191, 36, 0.25);
          color: #fde68a;
        }

        .status-registered {
          background: rgba(102, 126, 234, 0.12);
          border: 1px solid rgba(102, 126, 234, 0.25);
          color: #a5b4fc;
        }

        /* ===== BOTTOM NAV ===== */
        .bottom-nav {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding-top: 8px;
        }

        .bottom-link {
          background: none;
          border: none;
          color: rgba(255, 255, 255, 0.4);
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          padding: 10px 4px;
          transition: color 0.2s ease;
          letter-spacing: -0.01em;
        }

        .bottom-link:hover {
          color: rgba(255, 255, 255, 0.75);
        }

        .bottom-link-accent {
          color: #a78bfa;
        }

        .bottom-link-accent:hover {
          color: #c4b5fd;
        }

        /* ===== RESPONSIVE ===== */
        @media (max-width: 640px) {
          .top-nav {
            padding: 16px 20px;
          }

          .main-content {
            padding: 24px 16px 60px;
            gap: 18px;
          }

          .page-header {
            gap: 14px;
          }

          .header-icon {
            font-size: 40px;
          }

          .code-section,
          .url-section,
          .share-section {
            padding-left: 20px;
            padding-right: 20px;
          }

          .card-header {
            padding: 18px 20px;
          }

          .code-text {
            font-size: 20px;
          }

          .stats-grid {
            grid-template-columns: repeat(2, 1fr);
          }

          .stat-item:nth-child(2) {
            border-right: none;
          }

          .stat-item:nth-child(1),
          .stat-item:nth-child(2) {
            border-bottom: 1px solid rgba(255, 255, 255, 0.06);
          }

          .share-buttons {
            flex-direction: column;
          }

          .share-btn {
            flex: none;
          }

          .activity-list {
            padding: 8px 12px;
          }

          .activity-item {
            flex-wrap: wrap;
          }

          .bottom-nav {
            flex-direction: column;
            gap: 8px;
            align-items: center;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .blob,
          .code-skeleton,
          .url-skeleton,
          .loading-dots span {
            animation: none;
          }
        }
      `}</style>
    </div>
  )
}
