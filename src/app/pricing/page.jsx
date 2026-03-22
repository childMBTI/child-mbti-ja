'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '../../contexts/AuthContext';
import { useFreeTrial } from '../../contexts/FreeTrialContext';
import { trackBeginCheckout } from '../../lib/analytics';

export default function PricingPage() {
  return (
    <Suspense fallback={<div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }} />}>
      <PricingContent />
    </Suspense>
  );
}

function PricingContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, loading, supabase } = useAuth();
  const { activateTrial } = useFreeTrial();
  const [mounted, setMounted] = useState(false);
  const [purchasing, setPurchasing] = useState(null);
  const [trialLoading, setTrialLoading] = useState(null);
  const [error, setError] = useState('');
  const [referralCredit, setReferralCredit] = useState(0);
  const [useCredit, setUseCredit] = useState(false);
  const mbtiType = searchParams.get('type') || '';

  useEffect(() => {
    setMounted(true);
  }, []);

  // Fetch referral credit balance
  useEffect(() => {
    if (!user || !supabase) return;
    supabase
      .from('profiles')
      .select('referral_credit')
      .eq('id', user.id)
      .single()
      .then(({ data }) => {
        if (data?.referral_credit > 0) {
          setReferralCredit(data.referral_credit);
          setUseCredit(true);
        }
      });
  }, [user, supabase]);

  const tiers = [
    {
      id: 'basic',
      name: 'ベーシック',
      price: 500,
      originalPrice: 980,
      description: 'お子さまの性格を深く理解する第一歩',
      pages: '約8ページ',
      features: [
        '性格タイプ詳細分析',
        '学習スタイル分析',
        'コミュニケーションのコツ',
      ],
      allFeatures: [
        { name: '性格タイプ詳細分析', included: true },
        { name: '学習スタイル分析', included: true },
        { name: 'コミュニケーションのコツ', included: true },
        { name: '保護者ガイド', included: false },
        { name: '友達相性分析', included: false },
        { name: 'レーダーチャート', included: false },
        { name: '推奨活動', included: false },
        { name: '親子相性分析', included: false },
        { name: 'きょうだい相性', included: false },
        { name: '家族コミュニケーション戦略', included: false },
      ],
      color: '#667eea',
      popular: false,
    },
    {
      id: 'premium',
      name: 'プレミアム',
      price: 1000,
      originalPrice: 1480,
      description: '一番人気！お子さまの可能性を最大限に引き出す',
      pages: '約25ページ',
      features: [
        '性格タイプ詳細分析',
        '学習スタイル分析',
        'コミュニケーションのコツ',
        '保護者ガイド',
        '友達相性分析',
        'レーダーチャート',
        '推奨活動',
      ],
      allFeatures: [
        { name: '性格タイプ詳細分析', included: true },
        { name: '学習スタイル分析', included: true },
        { name: 'コミュニケーションのコツ', included: true },
        { name: '保護者ガイド', included: true },
        { name: '友達相性分析', included: true },
        { name: 'レーダーチャート', included: true },
        { name: '推奨活動', included: true },
        { name: '親子相性分析', included: false },
        { name: 'きょうだい相性', included: false },
        { name: '家族コミュニケーション戦略', included: false },
      ],
      color: '#f59e0b',
      popular: true,
    },
    {
      id: 'family',
      name: 'ファミリー',
      price: 1500,
      originalPrice: 2980,
      description: '家族みんなの絆を深める完全版',
      pages: '約35ページ',
      features: [
        '性格タイプ詳細分析',
        '学習スタイル分析',
        'コミュニケーションのコツ',
        '保護者ガイド',
        '友達相性分析',
        'レーダーチャート',
        '推奨活動',
        '親子相性分析',
        'きょうだい相性',
        '家族コミュニケーション戦略',
      ],
      allFeatures: [
        { name: '性格タイプ詳細分析', included: true },
        { name: '学習スタイル分析', included: true },
        { name: 'コミュニケーションのコツ', included: true },
        { name: '保護者ガイド', included: true },
        { name: '友達相性分析', included: true },
        { name: 'レーダーチャート', included: true },
        { name: '推奨活動', included: true },
        { name: '親子相性分析', included: true },
        { name: 'きょうだい相性', included: true },
        { name: '家族コミュニケーション戦略', included: true },
      ],
      color: '#ec4899',
      popular: false,
    },
  ];

  const handlePurchase = async (tier) => {
    if (!user) {
      router.push(`/login?redirect=/pricing?type=${mbtiType}`);
      return;
    }

    if (!mbtiType) {
      setError('MBTIタイプが指定されていません。テストを受けてから購入してください。');
      return;
    }

    try {
      setPurchasing(tier.id);
      setError('');

      // GA4: track checkout initiation
      trackBeginCheckout(tier.id, tier.price, mbtiType);

      const res = await fetch('/api/payment/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productSlug: `${tier.id}-report`,
          mbtiType: mbtiType.toUpperCase(),
          useReferralCredit: useCredit && referralCredit > 0,
        }),
      });

      const data = await res.json().catch(() => ({ error: `サーバーエラー (${res.status})` }));

      if (!res.ok) {
        throw new Error(data.error || '決済セッションの作成に失敗しました');
      }

      if (data.sessionUrl) {
        window.location.href = data.sessionUrl;
      } else {
        throw new Error('決済URLが取得できませんでした');
      }
    } catch (err) {
      console.error('Payment error:', err);
      setError(err.message || '決済の開始に失敗しました。もう一度お試しください。');
    } finally {
      setPurchasing(null);
    }
  };

  const handleFreeTrial = async (tier) => {
    if (!user) {
      router.push(`/login?redirect=/pricing?type=${mbtiType}&trial=${tier.id}`);
      return;
    }

    setTrialLoading(tier.id);
    const result = await activateTrial(tier.id, mbtiType);

    if (result.success) {
      router.push(`/result/${mbtiType.toLowerCase()}?trial=true`);
    } else {
      alert('無料体験の有効化に失敗しました。もう一度お試しください。');
    }
    setTrialLoading(null);
  };

  if (!mounted) return null;

  return (
    <div className="pricing-container">
      {/* v2.0 Launch Banner */}
      <div className="launch-banner">
        <div className="launch-badge">v2.0</div>
        <h2>v2.0リリース記念！全プラン無料体験中</h2>
        <p>期間限定でプレミアムレポートを無料でお試しいただけます</p>
      </div>

      <div className="pricing-header">
        <button className="back-button" onClick={() => router.back()}>
          ← 戻る
        </button>
        <h1 className="pricing-title">
          {mbtiType ? (
            <>
              <span className="type-badge">{mbtiType}</span>
              タイプの詳細レポート
            </>
          ) : (
            'MBTI詳細レポートを選ぶ'
          )}
        </h1>
        <p className="pricing-subtitle">
          お子さまの性格をもっと深く理解して、<br />
          成長をサポートしませんか？
        </p>
      </div>

      {error && (
        <div className="error-banner">
          <span>⚠️</span> {error}
        </div>
      )}

      {referralCredit > 0 && (
        <div className="credit-banner">
          <div className="credit-info">
            <span className="credit-icon">🎁</span>
            <span className="credit-text">
              紹介クレジット: <strong>¥{referralCredit.toLocaleString()}</strong> 利用可能
            </span>
          </div>
          <label className="credit-toggle">
            <input
              type="checkbox"
              checked={useCredit}
              onChange={(e) => setUseCredit(e.target.checked)}
            />
            <span className="toggle-label">クレジットを使用する</span>
          </label>
        </div>
      )}

      <div className="tiers-grid">
        {tiers.map((tier) => (
          <div
            key={tier.id}
            className={`tier-card ${tier.popular ? 'popular' : ''}`}
            style={{ '--tier-color': tier.color }}
          >
            {tier.popular && (
              <div className="popular-badge">🏆 一番人気</div>
            )}
            <div className="tier-header">
              <h2 className="tier-name">{tier.name}</h2>
              <p className="tier-description">{tier.description}</p>
            </div>
            <div className="tier-price">
              <span className="original-price">
                ¥{tier.originalPrice.toLocaleString()}
              </span>
              {useCredit && referralCredit > 0 ? (
                <>
                  <span className="original-price">
                    ¥{tier.price.toLocaleString()}
                  </span>
                  <span className="current-price discounted">
                    ¥{Math.max(0, tier.price - Math.min(referralCredit, tier.price)).toLocaleString()}
                  </span>
                  <span className="price-tax">（税込・クレジット適用）</span>
                </>
              ) : (
                <>
                  <span className="new-price">
                    ¥{tier.price.toLocaleString()}
                  </span>
                  <span className="price-tax">（税込）</span>
                </>
              )}
            </div>
            <p className="tier-pages">📄 {tier.pages}</p>

            {/* Feature list with checkmarks */}
            <ul className="tier-features">
              {tier.allFeatures.map((feature, i) => (
                <li key={i} className={feature.included ? 'feature-included' : 'feature-not-included'}>
                  <span className="feature-icon">{feature.included ? '✅' : '❌'}</span>
                  {feature.name}
                </li>
              ))}
            </ul>

            {/* Disabled KOMOJU purchase button */}
            <button
              className="purchase-button purchase-disabled"
              disabled
            >
              決済準備中
            </button>

            {/* Free trial button */}
            <button
              className="free-trial-btn"
              onClick={() => handleFreeTrial(tier)}
              disabled={trialLoading === tier.id}
            >
              {trialLoading === tier.id ? (
                <>
                  <span className="btn-spinner"></span>
                  有効化中...
                </>
              ) : (
                '✨ 無料体験で今すぐ読む'
              )}
            </button>
          </div>
        ))}
      </div>

      <div className="pricing-faq">
        <h2>よくある質問</h2>
        <div className="faq-grid">
          <div className="faq-item">
            <h3>📱 レポートはどのように届きますか？</h3>
            <p>ご購入後、マイページからPDFをダウンロードできます。メールでもダウンロードリンクをお送りします。</p>
          </div>
          <div className="faq-item">
            <h3>💳 支払い方法は？</h3>
            <p>クレジットカード、PayPay、コンビニ払いに対応しています。</p>
          </div>
          <div className="faq-item">
            <h3>📄 レポートの内容は信頼できますか？</h3>
            <p>児童心理学の専門知識に基づいて作成されています。お子さまの個性を肯定的に理解するためのガイドです。</p>
          </div>
          <div className="faq-item">
            <h3>🔄 返金はできますか？</h3>
            <p>デジタル商品のため、ダウンロード前であれば返金可能です。詳しくは特定商取引法ページをご確認ください。</p>
          </div>
        </div>
      </div>

      <div className="payment-methods-section">
        <p className="payment-methods-label">ご利用可能なお支払い方法</p>
        <div className="payment-methods-row">
          <div className="payment-badge">💳 クレジットカード</div>
          <div className="payment-badge paypay-badge">PayPay</div>
          <div className="payment-badge">🏪 コンビニ払い</div>
        </div>
        <p className="payment-secure">🔒 安全な決済処理（KOMOJU）</p>
      </div>

      <div className="pricing-footer">
        <p>
          <a href="/tokusho">特定商取引法に基づく表記</a>
          {' '}|{' '}
          <a href="/legal">プライバシーポリシー</a>
          {' '}|{' '}
          <a href="mailto:admin@childmbti.com">admin@childmbti.com</a>
        </p>
      </div>

      <style jsx>{`
        /* v2.0 Launch Banner */
        .launch-banner {
          text-align: center;
          padding: 32px 24px;
          background: linear-gradient(135deg, #7c3aed 0%, #ec4899 50%, #f97316 100%);
          border-radius: 24px;
          margin: 0 auto 32px;
          max-width: 700px;
          position: relative;
          overflow: hidden;
          box-shadow: 0 8px 32px rgba(124, 58, 237, 0.3);
        }

        .launch-banner::before {
          content: '';
          position: absolute;
          inset: 0;
          background: radial-gradient(circle at 30% 50%, rgba(255,255,255,0.15) 0%, transparent 60%);
          pointer-events: none;
        }

        .launch-badge {
          display: inline-block;
          background: rgba(255, 255, 255, 0.25);
          backdrop-filter: blur(8px);
          color: white;
          font-size: 14px;
          font-weight: 900;
          padding: 6px 20px;
          border-radius: 20px;
          letter-spacing: 2px;
          margin-bottom: 12px;
          border: 1px solid rgba(255, 255, 255, 0.3);
        }

        .launch-banner h2 {
          color: white;
          font-size: 22px;
          font-weight: 800;
          margin: 0 0 8px 0;
          text-shadow: 0 2px 8px rgba(0,0,0,0.15);
        }

        .launch-banner p {
          color: rgba(255, 255, 255, 0.9);
          font-size: 14px;
          margin: 0;
        }

        .credit-banner {
          max-width: 600px;
          margin: 0 auto 24px;
          background: rgba(255, 255, 255, 0.15);
          backdrop-filter: blur(10px);
          border-radius: 16px;
          padding: 16px 24px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 12px;
          border: 1px solid rgba(255, 255, 255, 0.25);
        }
        .credit-info {
          display: flex;
          align-items: center;
          gap: 8px;
          color: white;
          font-size: 15px;
        }
        .credit-icon {
          font-size: 20px;
        }
        .credit-toggle {
          display: flex;
          align-items: center;
          gap: 8px;
          cursor: pointer;
          color: white;
          font-size: 14px;
        }
        .credit-toggle input[type="checkbox"] {
          width: 18px;
          height: 18px;
          accent-color: #f59e0b;
          cursor: pointer;
        }
        .current-price.discounted {
          color: #fbbf24;
        }

        .pricing-container {
          min-height: 100vh;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          padding: 40px 20px;
          font-family: 'Hiragino Sans', 'Hiragino Kaku Gothic ProN', 'Noto Sans JP', sans-serif;
        }

        .pricing-header {
          text-align: center;
          max-width: 700px;
          margin: 0 auto 40px;
        }

        .back-button {
          background: rgba(255, 255, 255, 0.15);
          border: 1px solid rgba(255, 255, 255, 0.3);
          color: white;
          padding: 8px 20px;
          border-radius: 20px;
          cursor: pointer;
          font-size: 14px;
          margin-bottom: 24px;
          transition: all 0.2s;
        }

        .back-button:hover {
          background: rgba(255, 255, 255, 0.25);
        }

        .pricing-title {
          font-size: 28px;
          color: white;
          margin-bottom: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          flex-wrap: wrap;
        }

        .type-badge {
          background: rgba(255, 255, 255, 0.2);
          padding: 4px 16px;
          border-radius: 12px;
          font-size: 24px;
          letter-spacing: 2px;
        }

        .pricing-subtitle {
          color: rgba(255, 255, 255, 0.85);
          font-size: 16px;
          line-height: 1.8;
        }

        .tiers-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 24px;
          max-width: 1100px;
          margin: 0 auto 60px;
        }

        .tier-card {
          background: rgba(255, 255, 255, 0.95);
          border-radius: 20px;
          padding: 32px 24px;
          position: relative;
          transition: transform 0.3s, box-shadow 0.3s;
          display: flex;
          flex-direction: column;
        }

        .tier-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.15);
        }

        .tier-card.popular {
          border: 3px solid var(--tier-color);
          transform: scale(1.03);
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.15);
        }

        .tier-card.popular:hover {
          transform: scale(1.03) translateY(-4px);
        }

        .popular-badge {
          position: absolute;
          top: -14px;
          left: 50%;
          transform: translateX(-50%);
          background: var(--tier-color);
          color: white;
          padding: 6px 24px;
          border-radius: 20px;
          font-size: 14px;
          font-weight: bold;
          white-space: nowrap;
        }

        .tier-header {
          text-align: center;
          margin-bottom: 20px;
        }

        .tier-name {
          font-size: 22px;
          color: #1a1a2e;
          margin-bottom: 8px;
        }

        .tier-description {
          font-size: 13px;
          color: #666;
          line-height: 1.6;
        }

        .tier-price {
          text-align: center;
          margin-bottom: 12px;
        }

        .original-price {
          display: block;
          text-decoration: line-through;
          color: #999;
          font-size: 14px;
          margin-bottom: 2px;
        }

        .current-price {
          font-size: 36px;
          font-weight: bold;
          color: var(--tier-color);
        }

        .new-price {
          font-size: 36px;
          font-weight: bold;
          color: var(--tier-color);
          display: block;
        }

        .price-tax {
          font-size: 12px;
          color: #888;
        }

        .tier-pages {
          text-align: center;
          font-size: 13px;
          color: #666;
          margin-bottom: 20px;
        }

        .tier-features {
          list-style: none;
          padding: 0;
          margin: 0 0 24px;
          flex: 1;
        }

        .tier-features li {
          padding: 8px 0;
          border-bottom: 1px solid #f0f0f0;
          font-size: 14px;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .feature-included {
          color: #333;
        }

        .feature-not-included {
          color: #ccc;
        }

        .feature-icon {
          flex-shrink: 0;
          width: 20px;
          text-align: center;
        }

        .purchase-button {
          width: 100%;
          padding: 14px;
          background: var(--tier-color);
          color: white;
          border: none;
          border-radius: 12px;
          font-size: 16px;
          font-weight: bold;
          cursor: pointer;
          transition: all 0.2s;
        }

        .purchase-button:hover:not(:disabled) {
          opacity: 0.9;
          transform: translateY(-1px);
        }

        .purchase-button:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }

        .purchase-disabled {
          background: #9ca3af !important;
          color: #e5e7eb !important;
          cursor: not-allowed !important;
          opacity: 0.6;
        }

        .purchase-disabled:hover {
          transform: none !important;
        }

        /* Free Trial Button */
        .free-trial-btn {
          width: 100%;
          padding: 16px;
          margin-top: 12px;
          background: linear-gradient(135deg, #10b981, #14b8a6);
          color: white;
          border: none;
          border-radius: 12px;
          font-size: 17px;
          font-weight: 800;
          cursor: pointer;
          transition: all 0.3s;
          box-shadow: 0 4px 16px rgba(16, 185, 129, 0.4);
          position: relative;
          overflow: hidden;
          animation: trialPulse 2.5s ease-in-out infinite;
        }

        .free-trial-btn::before {
          content: '';
          position: absolute;
          top: -50%;
          left: -50%;
          width: 200%;
          height: 200%;
          background: radial-gradient(circle, rgba(255,255,255,0.15) 0%, transparent 60%);
          animation: trialShimmer 3s ease-in-out infinite;
        }

        .free-trial-btn:hover:not(:disabled) {
          transform: translateY(-3px);
          box-shadow: 0 8px 24px rgba(16, 185, 129, 0.5);
          background: linear-gradient(135deg, #059669, #0d9488);
        }

        .free-trial-btn:disabled {
          opacity: 0.7;
          cursor: not-allowed;
          animation: none;
        }

        @keyframes trialPulse {
          0%, 100% { box-shadow: 0 4px 16px rgba(16, 185, 129, 0.4); }
          50% { box-shadow: 0 4px 24px rgba(16, 185, 129, 0.65); }
        }

        @keyframes trialShimmer {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }

        .btn-spinner {
          display: inline-block;
          width: 16px;
          height: 16px;
          border: 2px solid rgba(255, 255, 255, 0.3);
          border-top: 2px solid white;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
          margin-right: 8px;
          vertical-align: middle;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .error-banner {
          max-width: 600px;
          margin: 0 auto 20px;
          padding: 14px 20px;
          background: rgba(239, 68, 68, 0.15);
          border: 1px solid rgba(239, 68, 68, 0.4);
          border-radius: 12px;
          color: #fca5a5;
          font-size: 14px;
          text-align: center;
        }

        .pricing-faq {
          max-width: 900px;
          margin: 0 auto 60px;
        }

        .pricing-faq h2 {
          text-align: center;
          color: white;
          font-size: 24px;
          margin-bottom: 30px;
        }

        .faq-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 20px;
        }

        .faq-item {
          background: rgba(255, 255, 255, 0.12);
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255, 255, 255, 0.2);
          border-radius: 16px;
          padding: 24px;
        }

        .faq-item h3 {
          color: white;
          font-size: 15px;
          margin-bottom: 10px;
        }

        .faq-item p {
          color: rgba(255, 255, 255, 0.8);
          font-size: 13px;
          line-height: 1.7;
        }

        .payment-methods-section {
          text-align: center;
          max-width: 600px;
          margin: 0 auto 40px;
        }

        .payment-methods-label {
          color: rgba(255, 255, 255, 0.7);
          font-size: 14px;
          margin-bottom: 16px;
        }

        .payment-methods-row {
          display: flex;
          justify-content: center;
          gap: 12px;
          flex-wrap: wrap;
          margin-bottom: 12px;
        }

        .payment-badge {
          background: rgba(255, 255, 255, 0.1);
          border: 1px solid rgba(255, 255, 255, 0.2);
          color: white;
          padding: 10px 20px;
          border-radius: 10px;
          font-size: 14px;
          font-weight: 600;
        }

        .paypay-badge {
          background: rgba(255, 0, 0, 0.15);
          border-color: rgba(255, 0, 0, 0.3);
          color: #ff4444;
        }

        .payment-secure {
          color: rgba(255, 255, 255, 0.5);
          font-size: 12px;
        }

        .pricing-footer {
          text-align: center;
          color: rgba(255, 255, 255, 0.6);
          font-size: 13px;
          padding-bottom: 40px;
        }

        .pricing-footer a {
          color: rgba(255, 255, 255, 0.8);
        }

        @media (max-width: 768px) {
          .pricing-container {
            padding: 24px 16px;
          }
          .pricing-title {
            font-size: 22px;
          }
          .tiers-grid {
            grid-template-columns: 1fr;
          }
          .tier-card.popular {
            transform: none;
          }
          .tier-card.popular:hover {
            transform: translateY(-4px);
          }
          .launch-banner h2 {
            font-size: 18px;
          }
          .launch-banner {
            padding: 24px 16px;
          }
        }
      `}</style>
    </div>
  );
}
