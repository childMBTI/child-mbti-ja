'use client';

import { useAuth } from '../../contexts/AuthContext';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState, useEffect, Suspense } from 'react';
import { trackPurchase, trackPdfDownloaded } from '../../lib/analytics';
import FirstLoginTutorial from '../../components/FirstLoginTutorial';

export default function DashboardPage() {
  return (
    <Suspense fallback={<div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%)' }} />}>
      <DashboardContent />
    </Suspense>
  );
}

function DashboardContent() {
  const { user, signOut, supabase, loading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [testHistory, setTestHistory] = useState([]);
  const [orders, setOrders] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [downloadingId, setDownloadingId] = useState(null);
  const [signingOut, setSigningOut] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState(null);
  const [showTutorial, setShowTutorial] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (user && !localStorage.getItem('tutorial-v2-completed')) {
      const timer = setTimeout(() => setShowTutorial(true), 500);
      return () => clearTimeout(timer);
    }
  }, [user]);

  const handleTutorialComplete = () => {
    localStorage.setItem('tutorial-v2-completed', 'true');
    setShowTutorial(false);
  };

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (user && supabase) {
      fetchTestHistory();
      fetchOrders();
    }
  }, [user, supabase]);

  // Check order status when returning from KOMOJU payment
  useEffect(() => {
    const orderId = searchParams.get('order');
    if (!orderId || !user) return;

    let pollInterval = null;
    let cancelled = false;

    const checkOrderStatus = async () => {
      setPaymentStatus('checking');
      try {
        const res = await fetch(`/api/payment/status?orderId=${orderId}`);
        const data = await res.json();
        if (cancelled) return;
        if (data.status === 'paid') {
          setPaymentStatus('success');
          trackPurchase(orderId, data.tier, data.amount);
          fetchOrders();
        } else if (data.status === 'pending') {
          setPaymentStatus('processing');
          let attempts = 0;
          pollInterval = setInterval(async () => {
            if (cancelled) { clearInterval(pollInterval); return; }
            attempts++;
            try {
              const r = await fetch(`/api/payment/status?orderId=${orderId}`);
              const d = await r.json();
              if (cancelled) { clearInterval(pollInterval); return; }
              if (d.status === 'paid') {
                clearInterval(pollInterval);
                setPaymentStatus('success');
                trackPurchase(orderId, d.tier, d.amount);
                fetchOrders();
              } else if (d.status === 'failed' || d.status === 'expired' || attempts >= 10) {
                clearInterval(pollInterval);
                setPaymentStatus(d.status === 'failed' ? 'failed' : d.status === 'expired' ? 'expired' : 'processing');
              }
            } catch {
              // ignore polling errors
            }
          }, 3000);
        } else if (data.status === 'failed') {
          setPaymentStatus('failed');
        }
      } catch {
        if (!cancelled) setPaymentStatus(null);
      }
    };

    checkOrderStatus();

    return () => {
      cancelled = true;
      if (pollInterval) clearInterval(pollInterval);
    };
  }, [searchParams, user]);

  const fetchTestHistory = async () => {
    try {
      setHistoryLoading(true);
      const { data } = await supabase
        .from('test_results')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });
      setTestHistory(data || []);
    } catch (err) {
      console.error('テスト履歴の取得に失敗しました:', err);
      setTestHistory([]);
    } finally {
      setHistoryLoading(false);
    }
  };

  const fetchOrders = async () => {
    try {
      setOrdersLoading(true);
      const { data } = await supabase
        .from('orders')
        .select('*, products(name, tier)')
        .eq('user_id', user.id)
        .in('status', ['paid', 'pending'])
        .order('created_at', { ascending: false });
      setOrders(data || []);
    } catch (err) {
      console.error('注文履歴の取得に失敗しました:', err);
      setOrders([]);
    } finally {
      setOrdersLoading(false);
    }
  };

  const handleDownloadPdf = async (order) => {
    try {
      setDownloadingId(order.id);
      const res = await fetch('/api/pdf/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mbtiType: order.mbti_type,
          tier: order.products?.tier || 'basic',
          orderId: order.id,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'ダウンロードに失敗しました');
      }

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `childmbti-${order.mbti_type}-report.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('PDF download error:', err);
      alert(err.message || 'ダウンロードに失敗しました。もう一度お試しください。');
    } finally {
      setDownloadingId(null);
    }
  };

  const handleSignOut = async () => {
    try {
      setSigningOut(true);
      await signOut();
      router.push('/');
    } catch (err) {
      console.error('ログアウトエラー:', err);
      setSigningOut(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('ja-JP', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const getMbtiTypeLabel = (result) => {
    if (!result) return null;
    const type = result.mbti_type || result.type || result.result;
    return type ? type.toUpperCase() : null;
  };

  const getUserDisplayName = () => {
    if (!user) return '';
    const meta = user.user_metadata;
    if (meta?.full_name) return meta.full_name;
    if (meta?.name) return meta.name;
    if (user.email) return user.email.split('@')[0];
    return 'ゲスト';
  };

  if (!mounted || loading) {
    return (
      <div className="loading-screen">
        <div className="loading-orb"></div>
        <p className="loading-text">読み込み中...</p>
        <style jsx>{`
          .loading-screen {
            min-height: 100vh;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 20px;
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
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="dashboard-root">
      {showTutorial && <FirstLoginTutorial onComplete={handleTutorialComplete} />}

      {/* Animated background blobs */}
      <div className="bg-layer" aria-hidden="true">
        <div className="blob blob-1"></div>
        <div className="blob blob-2"></div>
        <div className="blob blob-3"></div>
      </div>

      <div className="dashboard-layout">

        {/* ===== TOP NAV ===== */}
        <header className="top-nav">
          <button
            onClick={() => router.push('/')}
            className="nav-logo-btn"
            aria-label="ホームへ戻る"
          >
            <span className="logo-icon">🌟</span>
            <span className="logo-text">こどもMBTI</span>
          </button>

          <nav className="nav-actions">
            <button
              onClick={() => router.push('/survey')}
              className="btn-outline-white"
            >
              新しいテストを受ける
            </button>
            <button
              onClick={handleSignOut}
              disabled={signingOut}
              className="btn-signout"
            >
              {signingOut ? (
                <span className="signout-spinner"></span>
              ) : (
                'ログアウト'
              )}
            </button>
          </nav>
        </header>

        {/* ===== MAIN CONTENT ===== */}
        <main className="dashboard-main">

          {/* Payment Status Banner */}
          {paymentStatus === 'success' && (
            <div className="payment-banner payment-success">
              <span>✅</span>
              <div>
                <strong>お支払いが完了しました！</strong>
                <p>レポートのダウンロードが可能です。</p>
              </div>
            </div>
          )}
          {paymentStatus === 'processing' && (
            <div className="payment-banner payment-processing">
              <span className="signout-spinner" style={{ width: 20, height: 20, borderColor: 'rgba(251, 191, 36, 0.3)', borderTopColor: '#fbbf24' }}></span>
              <div>
                <strong>お支払いを確認中...</strong>
                <p>決済の確認に少しお時間がかかる場合があります。</p>
              </div>
            </div>
          )}
          {paymentStatus === 'failed' && (
            <div className="payment-banner payment-failed">
              <span>❌</span>
              <div>
                <strong>お支払いに失敗しました</strong>
                <p>もう一度お試しいただくか、別のお支払い方法をお選びください。</p>
              </div>
            </div>
          )}

          {/* Welcome Hero */}
          <section className="welcome-section">
            <div className="welcome-avatar">
              {user.user_metadata?.avatar_url ? (
                <img
                  src={user.user_metadata.avatar_url}
                  alt="プロフィール画像"
                  className="avatar-image"
                />
              ) : (
                <div className="avatar-placeholder">
                  {getUserDisplayName().charAt(0).toUpperCase()}
                </div>
              )}
            </div>
            <div className="welcome-text">
              <p className="welcome-greeting">おかえりなさい</p>
              <h1 className="welcome-name">{getUserDisplayName()} さん</h1>
              <p className="welcome-sub">{user.email}</p>
            </div>
          </section>

          {/* Stats row */}
          <div className="stats-row">
            <div className="stat-card">
              <span className="stat-icon">📊</span>
              <span className="stat-number">{testHistory.length}</span>
              <span className="stat-label">受験回数</span>
            </div>
            <div className="stat-card">
              <span className="stat-icon">🎯</span>
              <span className="stat-number">
                {testHistory.length > 0
                  ? (getMbtiTypeLabel(testHistory[0]) || '—')
                  : '—'}
              </span>
              <span className="stat-label">最新タイプ</span>
            </div>
            <div className="stat-card">
              <span className="stat-icon">🏆</span>
              <span className="stat-number">
                {testHistory.length > 0
                  ? formatDate(testHistory[0]?.created_at).replace(/年.*/, '年')
                  : '—'}
              </span>
              <span className="stat-label">最終受験</span>
            </div>
          </div>

          {/* ===== v2.0 FEATURE CARD ===== */}
          <div className="v2-feature-card">
            <div className="v2-feature-inner">
              <div className="v2-feature-left">
                <div className="v2-badge">🆕 v2.0 新機能</div>
                <h3 className="v2-feature-title">次元別精密分析 & ベイズ確率分析</h3>
                <p className="v2-feature-desc">
                  テストを受けると、次元別精密分析・ベイズ確率分析・信頼度レベルが表示されます。
                </p>
                <div className="v2-feature-pills">
                  <span className="v2-pill">📊 次元別スコア</span>
                  <span className="v2-pill">🧠 確率算出</span>
                  <span className="v2-pill">🎯 信頼度</span>
                </div>
              </div>
              <button onClick={() => router.push('/survey')} className="v2-feature-btn">
                v2.0テストを受ける →
              </button>
            </div>
          </div>

          {/* ===== TEST HISTORY SECTION ===== */}
          <section className="content-card">
            <div className="card-header">
              <div className="card-header-left">
                <span className="card-icon">📚</span>
                <h2 className="card-title">テスト履歴</h2>
              </div>
              <button
                onClick={() => router.push('/survey')}
                className="btn-primary-sm"
              >
                新しくテスト
              </button>
            </div>

            {historyLoading ? (
              <div className="inner-loading">
                <div className="loading-dots">
                  <span></span><span></span><span></span>
                </div>
                <p>履歴を読み込み中...</p>
              </div>
            ) : testHistory.length === 0 ? (
              <div className="empty-state">
                <div className="empty-illustration">
                  <span className="empty-emoji">🌱</span>
                </div>
                <h3 className="empty-title">まだテストを受けていません</h3>
                <p className="empty-desc">
                  最初のMBTIテストを受けて、<br />
                  お子様の性格タイプを発見しましょう！
                </p>
                <button
                  onClick={() => router.push('/survey')}
                  className="btn-primary"
                >
                  <span>🚀</span>
                  今すぐテストを始める
                </button>
              </div>
            ) : (
              <ul className="history-list">
                {testHistory.map((entry, idx) => {
                  const mbtiType = getMbtiTypeLabel(entry);
                  return (
                    <li
                      key={entry.id || idx}
                      className="history-item"
                      style={{ animationDelay: `${idx * 60}ms` }}
                    >
                      <div className="history-left">
                        <div className="history-badge">
                          {mbtiType || '?'}
                        </div>
                        <div className="history-info">
                          <span className="history-type">
                            {mbtiType
                              ? `${mbtiType} タイプ`
                              : '性格タイプ結果'}
                          </span>
                          <span className="history-date">
                            {formatDate(entry.created_at)}
                          </span>
                        </div>
                      </div>
                      {mbtiType && (
                        <a
                          href={`/result/${mbtiType.toLowerCase()}`}
                          className="history-link"
                          aria-label={`${mbtiType}の結果を見る`}
                        >
                          結果を見る
                          <span className="link-arrow" aria-hidden="true">→</span>
                        </a>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          {/* ===== PURCHASED CONTENT SECTION ===== */}
          <section className="content-card">
            <div className="card-header">
              <div className="card-header-left">
                <span className="card-icon">🛍️</span>
                <h2 className="card-title">購入済みレポート</h2>
              </div>
              <button
                onClick={() => router.push('/pricing')}
                className="btn-primary-sm"
              >
                レポート購入
              </button>
            </div>

            {ordersLoading ? (
              <div className="inner-loading">
                <div className="loading-dots">
                  <span></span><span></span><span></span>
                </div>
                <p>読み込み中...</p>
              </div>
            ) : orders.length === 0 ? (
              <div className="empty-state empty-state-muted">
                <div className="empty-illustration">
                  <span className="empty-emoji">📄</span>
                </div>
                <h3 className="empty-title">まだレポートを購入していません</h3>
                <p className="empty-desc">
                  お子さまの性格をもっと深く理解する<br />
                  詳細レポートをご購入いただけます。
                </p>
                <button
                  onClick={() => router.push('/pricing')}
                  className="btn-primary"
                >
                  <span>📄</span>
                  レポートを見る
                </button>
              </div>
            ) : (
              <ul className="history-list">
                {orders.map((order, idx) => (
                  <li
                    key={order.id}
                    className="history-item"
                    style={{ animationDelay: `${idx * 60}ms` }}
                  >
                    <div className="history-left">
                      <div className="history-badge" style={{
                        background: order.products?.tier === 'family'
                          ? 'linear-gradient(135deg, #ec4899, #db2777)'
                          : order.products?.tier === 'premium'
                          ? 'linear-gradient(135deg, #f59e0b, #d97706)'
                          : 'linear-gradient(135deg, #667eea, #764ba2)'
                      }}>
                        {order.mbti_type}
                      </div>
                      <div className="history-info">
                        <span className="history-type">
                          {order.products?.name || 'レポート'}
                        </span>
                        <span className="history-date">
                          {formatDate(order.created_at)}
                        </span>
                      </div>
                    </div>
                    {order.status === 'paid' ? (
                      <button
                        onClick={() => handleDownloadPdf(order)}
                        disabled={downloadingId === order.id}
                        className="history-link download-btn"
                      >
                        {downloadingId === order.id ? (
                          <>
                            <span className="signout-spinner" style={{ width: 14, height: 14 }}></span>
                            生成中...
                          </>
                        ) : (
                          <>📥 ダウンロード</>
                        )}
                      </button>
                    ) : (
                      <span className="status-badge status-pending">
                        決済処理中...
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* ===== RELATIONSHIP MAP SECTION ===== */}
          <section className="content-card relationship-card">
            <div className="card-header">
              <div className="card-header-left">
                <span className="card-icon">🗺️</span>
                <h2 className="card-title">MBTI関係マップ</h2>
              </div>
              <button
                onClick={() => router.push('/dashboard/relationship-map')}
                className="btn-primary-sm"
              >
                マップを見る
              </button>
            </div>
            <div className="referral-body">
              <div className="referral-illustration" aria-hidden="true">
                <span className="referral-emoji-main">🌐</span>
                <div className="referral-sparkles">
                  <span>💫</span>
                  <span>🔗</span>
                  <span>💫</span>
                </div>
              </div>
              <div className="referral-content">
                <p className="referral-headline">
                  お子さまの人間関係を可視化しよう！
                </p>
                <p className="referral-desc">
                  友達・家族・先生との相性をマインドマップで表示。
                  お子さまの社会性を育てる羅針盤に。
                </p>
                <div className="referral-perks">
                  <div className="perk-item">
                    <span className="perk-icon">👫</span>
                    <span className="perk-text">友達・家族・先生との相性を一目で確認</span>
                  </div>
                  <div className="perk-item">
                    <span className="perk-icon">📊</span>
                    <span className="perk-text">無料で基本的な相性情報を閲覧</span>
                  </div>
                  <div className="perk-item">
                    <span className="perk-icon">📋</span>
                    <span className="perk-text">詳細な関係コンサルティングレポート</span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* ===== REFERRAL SECTION ===== */}
          <section className="content-card referral-card">
            <div className="card-header">
              <div className="card-header-left">
                <span className="card-icon">🎁</span>
                <h2 className="card-title">紹介プログラム</h2>
              </div>
              <button
                onClick={() => router.push('/referral')}
                className="btn-primary-sm"
              >
                詳細を見る
              </button>
            </div>
            <div className="referral-body">
              <div className="referral-illustration" aria-hidden="true">
                <span className="referral-emoji-main">👥</span>
                <div className="referral-sparkles">
                  <span>✨</span>
                  <span>⭐</span>
                  <span>✨</span>
                </div>
              </div>
              <div className="referral-content">
                <p className="referral-headline">
                  友達を紹介して¥100クレジットを獲得しよう！
                </p>
                <p className="referral-desc">
                  お友達にこどもMBTIを紹介すると、特別なクレジットをプレゼント。
                  レポート購入時にご利用いただけます！
                </p>
                <div className="referral-perks">
                  <div className="perk-item">
                    <span className="perk-icon">🎉</span>
                    <span className="perk-text">友達が登録するとクレジット獲得</span>
                  </div>
                  <div className="perk-item">
                    <span className="perk-icon">💝</span>
                    <span className="perk-text">無制限の紹介が可能</span>
                  </div>
                  <div className="perk-item">
                    <span className="perk-icon">🚀</span>
                    <span className="perk-text">クレジットでプレミアムコンテンツを解放</span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Footer nav */}
          <div className="bottom-nav">
            <button onClick={() => router.push('/')} className="bottom-link">
              ← ホームへ戻る
            </button>
            <button onClick={() => router.push('/survey')} className="bottom-link bottom-link-accent">
              新しいテストを受ける →
            </button>
          </div>
        </main>
      </div>

      <style jsx>{`
        /* ===== ROOT & BACKGROUND ===== */
        .dashboard-root {
          min-height: 100vh;
          background: linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%);
          position: relative;
          overflow-x: hidden;
          font-family: 'Helvetica Neue', 'Hiragino Kaku Gothic ProN', 'Meiryo', sans-serif;
        }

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
          opacity: 0.25;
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
        .dashboard-layout {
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

        .nav-actions {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .btn-outline-white {
          background: rgba(255, 255, 255, 0.1);
          border: 1px solid rgba(255, 255, 255, 0.25);
          color: white;
          padding: 10px 20px;
          border-radius: 10px;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
          white-space: nowrap;
        }

        .btn-outline-white:hover {
          background: rgba(255, 255, 255, 0.18);
          border-color: rgba(255, 255, 255, 0.45);
          transform: translateY(-1px);
        }

        .btn-signout {
          background: rgba(239, 68, 68, 0.15);
          border: 1px solid rgba(239, 68, 68, 0.35);
          color: #fca5a5;
          padding: 10px 20px;
          border-radius: 10px;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
          display: flex;
          align-items: center;
          justify-content: center;
          min-width: 92px;
        }

        .btn-signout:hover:not(:disabled) {
          background: rgba(239, 68, 68, 0.28);
          border-color: rgba(239, 68, 68, 0.6);
          transform: translateY(-1px);
        }

        .btn-signout:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .signout-spinner {
          display: inline-block;
          width: 16px;
          height: 16px;
          border: 2px solid rgba(252, 165, 165, 0.3);
          border-top: 2px solid #fca5a5;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        /* ===== MAIN ===== */
        .dashboard-main {
          flex: 1;
          max-width: 900px;
          width: 100%;
          margin: 0 auto;
          padding: 40px 24px 80px;
          display: flex;
          flex-direction: column;
          gap: 28px;
        }

        /* ===== PAYMENT BANNERS ===== */
        .payment-banner {
          display: flex;
          align-items: center;
          gap: 16px;
          padding: 20px 24px;
          border-radius: 16px;
          animation: slideDown 0.5s ease forwards;
        }

        .payment-banner span:first-child {
          font-size: 24px;
          flex-shrink: 0;
        }

        .payment-banner strong {
          display: block;
          font-size: 16px;
          margin-bottom: 4px;
        }

        .payment-banner p {
          font-size: 13px;
          margin: 0;
          opacity: 0.8;
        }

        .payment-success {
          background: rgba(16, 185, 129, 0.15);
          border: 1px solid rgba(16, 185, 129, 0.3);
          color: #a7f3d0;
        }

        .payment-processing {
          background: rgba(251, 191, 36, 0.15);
          border: 1px solid rgba(251, 191, 36, 0.3);
          color: #fde68a;
        }

        .payment-failed {
          background: rgba(239, 68, 68, 0.15);
          border: 1px solid rgba(239, 68, 68, 0.3);
          color: #fca5a5;
        }

        .status-badge {
          font-size: 12px;
          font-weight: 600;
          padding: 6px 12px;
          border-radius: 8px;
          white-space: nowrap;
        }

        .status-pending {
          background: rgba(251, 191, 36, 0.15);
          border: 1px solid rgba(251, 191, 36, 0.3);
          color: #fde68a;
        }

        /* ===== WELCOME SECTION ===== */
        .welcome-section {
          display: flex;
          align-items: center;
          gap: 24px;
          padding: 36px 40px;
          background: rgba(255, 255, 255, 0.06);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.12);
          border-radius: 24px;
          animation: slideDown 0.5s ease forwards;
        }

        @keyframes slideDown {
          from { opacity: 0; transform: translateY(-16px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .welcome-avatar {
          flex-shrink: 0;
        }

        .avatar-image {
          width: 72px;
          height: 72px;
          border-radius: 50%;
          object-fit: cover;
          border: 3px solid rgba(255, 255, 255, 0.25);
          box-shadow: 0 0 0 4px rgba(102, 126, 234, 0.3);
        }

        .avatar-placeholder {
          width: 72px;
          height: 72px;
          border-radius: 50%;
          background: linear-gradient(135deg, #667eea, #764ba2);
          color: white;
          font-size: 28px;
          font-weight: 800;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 3px solid rgba(255, 255, 255, 0.2);
          box-shadow: 0 0 0 4px rgba(102, 126, 234, 0.3);
        }

        .welcome-greeting {
          font-size: 14px;
          color: rgba(255, 255, 255, 0.55);
          margin: 0 0 4px;
          font-weight: 500;
          letter-spacing: 0.06em;
          text-transform: uppercase;
        }

        .welcome-name {
          font-size: clamp(1.5rem, 4vw, 2rem);
          font-weight: 800;
          color: white;
          margin: 0 0 6px;
          letter-spacing: -0.02em;
          background: linear-gradient(90deg, #fff 0%, #d8b4fe 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .welcome-sub {
          font-size: 14px;
          color: rgba(255, 255, 255, 0.45);
          margin: 0;
          font-weight: 400;
        }

        /* ===== STATS ROW ===== */
        .stats-row {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 16px;
          animation: slideDown 0.5s ease 0.1s both;
        }

        .stat-card {
          background: rgba(255, 255, 255, 0.06);
          backdrop-filter: blur(16px);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 18px;
          padding: 24px 20px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 6px;
          text-align: center;
          transition: all 0.25s ease;
        }

        .stat-card:hover {
          background: rgba(255, 255, 255, 0.1);
          transform: translateY(-3px);
          border-color: rgba(255, 255, 255, 0.2);
        }

        .stat-icon {
          font-size: 24px;
          margin-bottom: 4px;
        }

        .stat-number {
          font-size: 22px;
          font-weight: 800;
          color: white;
          letter-spacing: -0.02em;
          line-height: 1;
        }

        .stat-label {
          font-size: 12px;
          color: rgba(255, 255, 255, 0.5);
          font-weight: 500;
          letter-spacing: 0.04em;
        }

        /* ===== CONTENT CARDS ===== */
        .content-card {
          background: rgba(255, 255, 255, 0.06);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 24px;
          overflow: hidden;
          animation: slideDown 0.5s ease 0.2s both;
          transition: border-color 0.25s ease;
        }

        .content-card:hover {
          border-color: rgba(255, 255, 255, 0.18);
        }

        .card-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 24px 28px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
        }

        .card-header-left {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .card-icon {
          font-size: 22px;
          line-height: 1;
        }

        .card-title {
          font-size: 18px;
          font-weight: 700;
          color: white;
          margin: 0;
          letter-spacing: -0.01em;
        }

        .badge-coming-soon {
          font-size: 11px;
          font-weight: 700;
          color: #a78bfa;
          background: rgba(167, 139, 250, 0.15);
          border: 1px solid rgba(167, 139, 250, 0.3);
          padding: 4px 10px;
          border-radius: 20px;
          letter-spacing: 0.06em;
          text-transform: uppercase;
        }

        .btn-primary-sm {
          background: linear-gradient(135deg, #667eea, #764ba2);
          color: white;
          border: none;
          padding: 9px 18px;
          border-radius: 10px;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.2s ease;
          white-space: nowrap;
        }

        .btn-primary-sm:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(102, 126, 234, 0.4);
        }

        /* ===== INNER LOADING ===== */
        .inner-loading {
          padding: 60px 28px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 16px;
          color: rgba(255, 255, 255, 0.5);
          font-size: 14px;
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

        /* ===== EMPTY STATES ===== */
        .empty-state {
          padding: 56px 28px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 16px;
          text-align: center;
        }

        .empty-state-muted {
          padding: 40px 28px;
        }

        .empty-illustration {
          width: 80px;
          height: 80px;
          background: rgba(255, 255, 255, 0.06);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 4px;
        }

        .empty-emoji {
          font-size: 36px;
        }

        .empty-title {
          font-size: 18px;
          font-weight: 700;
          color: rgba(255, 255, 255, 0.85);
          margin: 0;
          letter-spacing: -0.01em;
        }

        .empty-desc {
          font-size: 14px;
          color: rgba(255, 255, 255, 0.45);
          margin: 0;
          line-height: 1.7;
        }

        .btn-primary {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          background: linear-gradient(135deg, #667eea, #764ba2);
          color: white;
          border: none;
          padding: 14px 28px;
          border-radius: 14px;
          font-size: 16px;
          font-weight: 700;
          cursor: pointer;
          margin-top: 8px;
          transition: all 0.25s ease;
          box-shadow: 0 8px 24px rgba(102, 126, 234, 0.35);
        }

        .btn-primary:hover {
          transform: translateY(-3px);
          box-shadow: 0 12px 32px rgba(102, 126, 234, 0.5);
        }

        /* ===== HISTORY LIST ===== */
        .history-list {
          list-style: none;
          margin: 0;
          padding: 12px 16px;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .history-item {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 16px 16px;
          background: rgba(255, 255, 255, 0.04);
          border: 1px solid rgba(255, 255, 255, 0.07);
          border-radius: 14px;
          transition: all 0.2s ease;
          animation: fadeSlideIn 0.4s ease both;
        }

        @keyframes fadeSlideIn {
          from { opacity: 0; transform: translateX(-12px); }
          to { opacity: 1; transform: translateX(0); }
        }

        .history-item:hover {
          background: rgba(255, 255, 255, 0.08);
          border-color: rgba(102, 126, 234, 0.4);
          transform: translateX(4px);
        }

        .history-left {
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .history-badge {
          width: 52px;
          height: 52px;
          border-radius: 14px;
          background: linear-gradient(135deg, #667eea, #764ba2);
          color: white;
          font-size: 13px;
          font-weight: 800;
          display: flex;
          align-items: center;
          justify-content: center;
          letter-spacing: -0.03em;
          flex-shrink: 0;
          box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
        }

        .history-info {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .history-type {
          font-size: 15px;
          font-weight: 700;
          color: rgba(255, 255, 255, 0.9);
          letter-spacing: -0.01em;
        }

        .history-date {
          font-size: 12px;
          color: rgba(255, 255, 255, 0.4);
          font-weight: 500;
        }

        .history-link {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          color: #a78bfa;
          text-decoration: none;
          font-size: 13px;
          font-weight: 700;
          padding: 8px 14px;
          border-radius: 8px;
          border: 1px solid rgba(167, 139, 250, 0.25);
          background: rgba(167, 139, 250, 0.08);
          white-space: nowrap;
          transition: all 0.2s ease;
          flex-shrink: 0;
        }

        .history-link:hover {
          background: rgba(167, 139, 250, 0.18);
          border-color: rgba(167, 139, 250, 0.5);
          color: #c4b5fd;
          transform: translateX(2px);
        }

        .link-arrow {
          font-size: 14px;
          transition: transform 0.15s ease;
        }

        .history-link:hover .link-arrow {
          transform: translateX(3px);
        }

        .download-btn {
          cursor: pointer;
          border: 1px solid rgba(16, 185, 129, 0.3);
          background: rgba(16, 185, 129, 0.1);
          color: #6ee7b7;
        }

        .download-btn:hover:not(:disabled) {
          background: rgba(16, 185, 129, 0.2);
          border-color: rgba(16, 185, 129, 0.5);
          color: #a7f3d0;
        }

        .download-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        /* ===== REFERRAL CARD ===== */
        .relationship-card {
          border-color: rgba(79, 209, 197, 0.2);
          background: rgba(79, 209, 197, 0.06);
        }

        .referral-card {
          border-color: rgba(167, 139, 250, 0.2);
          background: rgba(102, 126, 234, 0.06);
        }

        .referral-body {
          display: flex;
          align-items: flex-start;
          gap: 28px;
          padding: 28px 28px;
        }

        .referral-illustration {
          flex-shrink: 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
          width: 80px;
        }

        .referral-emoji-main {
          font-size: 44px;
          line-height: 1;
          filter: drop-shadow(0 4px 12px rgba(167, 139, 250, 0.4));
        }

        .referral-sparkles {
          display: flex;
          gap: 4px;
          font-size: 14px;
          opacity: 0.7;
          animation: sparkle 2s ease-in-out infinite;
        }

        @keyframes sparkle {
          0%, 100% { opacity: 0.5; transform: scale(0.9); }
          50% { opacity: 1; transform: scale(1.05); }
        }

        .referral-content {
          flex: 1;
          min-width: 0;
        }

        .referral-headline {
          font-size: 17px;
          font-weight: 700;
          color: rgba(255, 255, 255, 0.9);
          margin: 0 0 10px;
          line-height: 1.4;
          letter-spacing: -0.01em;
        }

        .referral-desc {
          font-size: 14px;
          color: rgba(255, 255, 255, 0.5);
          margin: 0 0 20px;
          line-height: 1.7;
        }

        .referral-perks {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .perk-item {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .perk-icon {
          font-size: 16px;
          line-height: 1;
          flex-shrink: 0;
        }

        .perk-text {
          font-size: 13px;
          color: rgba(255, 255, 255, 0.6);
          font-weight: 500;
        }

        /* ===== BOTTOM NAV ===== */
        .bottom-nav {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding-top: 8px;
          animation: slideDown 0.5s ease 0.35s both;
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

          .btn-outline-white {
            display: none;
          }

          .dashboard-main {
            padding: 24px 16px 60px;
            gap: 20px;
          }

          .welcome-section {
            flex-direction: column;
            text-align: center;
            padding: 28px 24px;
            gap: 16px;
          }

          .welcome-name {
            font-size: 1.5rem;
          }

          .stats-row {
            grid-template-columns: repeat(3, 1fr);
            gap: 10px;
          }

          .stat-card {
            padding: 16px 10px;
          }

          .stat-number {
            font-size: 16px;
          }

          .stat-label {
            font-size: 10px;
          }

          .card-header {
            padding: 20px 20px;
          }

          .card-title {
            font-size: 16px;
          }

          .history-list {
            padding: 8px 12px;
          }

          .history-item {
            flex-wrap: wrap;
            gap: 12px;
          }

          .history-link {
            width: 100%;
            justify-content: center;
          }

          .referral-body {
            flex-direction: column;
            align-items: center;
            text-align: center;
            padding: 24px 20px;
          }

          .perk-item {
            justify-content: center;
          }

          .bottom-nav {
            flex-direction: column;
            gap: 8px;
            align-items: center;
          }
        }

        /* ===== v2.0 FEATURE CARD ===== */
        .v2-feature-card {
          position: relative;
          border-radius: 24px;
          padding: 2px;
          background: linear-gradient(135deg, #7C3AED 0%, #F59E0B 50%, #EC4899 100%);
          animation: slideDown 0.5s ease 0.15s both;
        }

        .v2-feature-inner {
          background: rgba(15, 10, 40, 0.92);
          backdrop-filter: blur(20px);
          border-radius: 22px;
          padding: 28px 32px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 24px;
        }

        .v2-feature-left {
          display: flex;
          flex-direction: column;
          gap: 10px;
          flex: 1;
          min-width: 0;
        }

        .v2-badge {
          display: inline-flex;
          align-items: center;
          font-size: 11px;
          font-weight: 800;
          color: #F59E0B;
          background: rgba(245, 158, 11, 0.12);
          border: 1px solid rgba(245, 158, 11, 0.35);
          padding: 4px 12px;
          border-radius: 20px;
          letter-spacing: 0.06em;
          width: fit-content;
        }

        .v2-feature-title {
          font-size: 18px;
          font-weight: 800;
          color: white;
          margin: 0;
          letter-spacing: -0.02em;
          line-height: 1.3;
        }

        .v2-feature-desc {
          font-size: 14px;
          color: rgba(255, 255, 255, 0.55);
          margin: 0;
          line-height: 1.6;
        }

        .v2-feature-pills {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
        }

        .v2-pill {
          font-size: 11px;
          font-weight: 700;
          color: rgba(255, 255, 255, 0.7);
          background: rgba(255, 255, 255, 0.07);
          border: 1px solid rgba(255, 255, 255, 0.12);
          padding: 4px 10px;
          border-radius: 20px;
          letter-spacing: 0.03em;
        }

        .v2-feature-btn {
          background: linear-gradient(135deg, #7C3AED, #a855f7);
          color: white;
          border: none;
          padding: 14px 24px;
          border-radius: 14px;
          font-size: 15px;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.25s ease;
          box-shadow: 0 6px 20px rgba(124, 58, 237, 0.45);
          white-space: nowrap;
          flex-shrink: 0;
          font-family: inherit;
        }

        .v2-feature-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 10px 28px rgba(124, 58, 237, 0.6);
        }

        .v2-feature-btn:active {
          transform: translateY(0);
        }

        @media (max-width: 640px) {
          .v2-feature-inner {
            flex-direction: column;
            align-items: flex-start;
            padding: 22px 20px;
          }

          .v2-feature-btn {
            width: 100%;
            text-align: center;
          }

          .v2-feature-title {
            font-size: 16px;
          }
        }

        /* Respect motion preferences */
        @media (prefers-reduced-motion: reduce) {
          .blob,
          .referral-sparkles,
          .loading-dots span,
          .history-item,
          .welcome-section,
          .stats-row,
          .content-card,
          .v2-feature-card,
          .bottom-nav {
            animation: none;
          }
        }
      `}</style>
    </div>
  );
}
