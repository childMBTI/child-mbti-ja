'use client';

import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import LanguageSelector from '../components/LanguageSelector';
import V2FeatureShowcase from '../components/V2FeatureShowcase';
import V2LaunchPopup from '../components/V2LaunchPopup';

export default function HomePage() {
  const router = useRouter();
  const [isStarting, setIsStarting] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [showPopup, setShowPopup] = useState(false);
  const { t, language } = useLanguage();
  const { user, loading: authLoading } = useAuth();

  useEffect(() => {
    setMounted(true);
  }, []);

  // Dynamic title setting by language
  useEffect(() => {
    const titles = {
      ko: '어린이 MBTI - 성격 유형 테스트',
      en: 'Child MBTI - Personality Type Test',
      zh: '儿童MBTI - 性格类型测试',
      ja: 'こどもMBTI - 性格タイプテスト'
    };

    if (typeof document !== 'undefined') {
      document.title = titles[language] || titles.ko;
    }
  }, [language]);

  // V2 Launch Popup: show 5s after mount, respect 24h dismiss
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const dismissed = localStorage.getItem('v2popup-dismissed');
    if (!dismissed || (Date.now() - parseInt(dismissed) > 86400000)) {
      const timer = setTimeout(() => setShowPopup(true), 5000);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleStartTest = () => {
    setIsStarting(true);
    setTimeout(() => {
      router.push('/survey');
    }, 500);
  };

  if (!mounted) {
    return (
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
          border: '3px solid rgba(255,255,255,0.2)',
          borderTop: '3px solid white',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite'
        }} />
      </div>
    );
  }

  const features = [
    {
      icon: '⏱️',
      titleKey: 'landing.time.title',
      descKey: 'landing.time.desc',
      v2Note: 'v2.0: 5段階リッカート尺度で精密測定'
    },
    {
      icon: '💡',
      titleKey: 'landing.method.title',
      descKey: 'landing.method.desc',
      v2Note: 'v2.0: 加重スコアリングで正確な判定'
    },
    {
      icon: '🎯',
      titleKey: 'landing.types.title',
      descKey: 'landing.types.desc',
      v2Note: 'v2.0: ベイズ確率で全16タイプを分析'
    },
    {
      icon: '🔒',
      titleKey: 'landing.privacy.title',
      descKey: 'landing.privacy.desc',
      v2Note: 'v2.0: 年齢調整スコアリング搭載'
    }
  ];

  return (
    <div className="landing-container">
      {/* SEO Optimized Main Header */}
      <header className="seo-header">
        <h1 className="visually-hidden">子供MBTI | 子供の性格タイプテスト | 子供成長ガイド</h1>
      </header>

      {/* ========== 1. Hero Section (MODIFIED) ========== */}
      <section className="hero-section">
        <div className="hero-background">
          <div className="hero-gradient"></div>
          <div className="floating-elements">
            <div className="floating-circle circle-1"></div>
            <div className="floating-circle circle-2"></div>
            <div className="floating-circle circle-3"></div>
          </div>
        </div>

        <div className="container">
          {/* Top Navigation */}
          <div className="top-nav-wrapper">
            <LanguageSelector />
            {!authLoading && (
              <button
                className="auth-nav-button"
                onClick={() => router.push(user ? '/dashboard' : '/login')}
              >
                {user ? (
                  <>
                    {user.user_metadata?.avatar_url ? (
                      <img src={user.user_metadata.avatar_url} alt="" className="auth-avatar" />
                    ) : (
                      <span className="auth-icon">👤</span>
                    )}
                    <span>マイページ</span>
                  </>
                ) : (
                  <>
                    <span className="auth-icon">🔑</span>
                    <span>ログイン</span>
                  </>
                )}
              </button>
            )}
          </div>

          {/* Hero Content */}
          <div className="hero-content">
            <div className="hero-badge">
              <span className="badge-text">✨ 6-16歳 子供向け性格発見</span>
            </div>

            <h2 className="hero-title">
              <span className="title-highlight">こどもMBTI 性格タイプテスト</span>
              <span className="v2-badge">v2.0</span>
            </h2>

            <p className="hero-tagline">
              AI精密分析エンジン搭載 -- 若い探検家たちが自分を知るための楽しい性格発見の旅
            </p>

            <p className="hero-description">
              6-16歳のお子様のために特別に設計されたMBTI性格タイプテストで、自分の特別な性格を理解しましょう。この楽しくて無料のテストで、何があなたを特別にして、どう成長できるかを発見しましょう。
            </p>

            <div className="hero-seo-hook">
              <p className="seo-hook-main">
                <strong>🔍 あなたのMBTIを発見し、素晴らしい性格を学びましょう！</strong>
              </p>
              <p className="seo-hook-sub">
                あなたを独特にするものと、素敵な友達を作る方法を見つけましょう！若い心にとって理解しやすく、成長に役立つ楽しい性格洞察を提供します。
              </p>
            </div>

            <div className="cta-section">
              <div className="cta-buttons-row">
                <button
                  onClick={handleStartTest}
                  disabled={isStarting}
                  className={`cta-button ${isStarting ? 'cta-button-loading' : ''}`}
                  aria-label={isStarting ? t('landing.starting') : t('landing.start')}
                >
                  <span className="cta-icon">🚀</span>
                  <span className="cta-text">
                    {isStarting ? t('landing.starting') : t('landing.start')}
                  </span>
                  {isStarting && (
                    <div className="loading-spinner">
                      <div className="spinner"></div>
                    </div>
                  )}
                </button>

                {!user && (
                  <button
                    onClick={() => router.push('/login')}
                    className="cta-button-secondary"
                  >
                    <span className="cta-icon">🔑</span>
                    <span className="cta-text">ログインして特典を受け取る</span>
                  </button>
                )}
              </div>

              <div className="trust-indicators">
                <span className="trust-item">
                  <span className="trust-icon">👥</span>
                  <span className="trust-text">100%匿名</span>
                </span>
                <span className="trust-item">
                  <span className="trust-icon">🏆</span>
                  <span className="trust-text">子どもに優しい</span>
                </span>
                <span className="trust-item">
                  <span className="trust-icon">⚡</span>
                  <span className="trust-text">2分テスト</span>
                </span>
              </div>
            </div>
          </div>

          {/* V2 Launch Popup - inside hero section */}
          {showPopup && (
            <V2LaunchPopup onClose={() => {
              setShowPopup(false);
              localStorage.setItem('v2popup-dismissed', String(Date.now()));
            }} />
          )}
        </div>
      </section>

      {/* ========== 2. v2.0 Launch Banner (NEW) ========== */}
      <section className="launch-banner">
        <div className="launch-banner-inner">
          <div className="launch-sparkles">
            <span className="sparkle sparkle-1">✦</span>
            <span className="sparkle sparkle-2">✦</span>
            <span className="sparkle sparkle-3">✦</span>
            <span className="sparkle sparkle-4">✦</span>
          </div>
          <div className="launch-content">
            <p className="launch-main">🎉 v2.0正式リリース! AI精密分析エンジン搭載</p>
            <p className="launch-sub">期間限定 全プラン無料体験中</p>
          </div>
        </div>
      </section>

      {/* ========== 3. V2 Feature Showcase (NEW) ========== */}
      <V2FeatureShowcase />

      {/* ========== 4. Features Section (UPDATED) ========== */}
      <section className="features-section">
        <div className="container">
          <div className="features-header">
            <h2 className="features-title">
              こどもMBTIが若い探検家に特別な理由
            </h2>
            <p className="features-subtitle">
              6-16歳のお子様のために設計された楽しい性格発見と成長ガイド -- v2.0でさらに進化
            </p>
            <div className="seo-benefits">
              <h3 className="seo-benefits-title">お子様に優しいMBTIテストの特別なメリット</h3>
              <ul className="benefits-list">
                <li>✅ <strong>児童心理学の専門家</strong>が設計した子どもに優しい質問</li>
                <li>✅ <strong>成長と学習支援</strong>の個別化されたアドバイス</li>
                <li>✅ <strong>友情づくり</strong>の相性分析でより良い関係を</li>
                <li>✅ <strong>学習スタイル発見</strong>に最適化された性格解読</li>
                <li>✅ <strong>情緒的発達</strong>と結びついた成長ガイド</li>
              </ul>
            </div>
          </div>

          <div className="features-grid">
            {features.map((feature, index) => (
              <div key={index} className={`feature-card card-${index + 1}`}>
                <div className="feature-icon">
                  <span>{feature.icon}</span>
                </div>
                <div className="feature-content">
                  <h3 className="feature-title">
                    {t(feature.titleKey)}
                  </h3>
                  <p className="feature-description">
                    {t(feature.descKey)}
                  </p>
                  <p className="feature-v2-note">{feature.v2Note}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========== 5. Free Trial Promotion (NEW) ========== */}
      <section className="trial-section">
        <div className="container">
          <div className="trial-header">
            <h2 className="trial-title">📋 プレミアムレポート</h2>
            <p className="trial-subtitle">v2.0リリース記念 全プラン無料体験中</p>
          </div>

          <div className="pricing-cards">
            {/* Basic */}
            <div className="pricing-card">
              <div className="pricing-card-header">
                <h3 className="pricing-name">ベーシック</h3>
                <div className="pricing-price">
                  <span className="price-original">¥500</span>
                  <span className="price-trial">無料体験</span>
                </div>
              </div>
              <ul className="pricing-features">
                <li>基本性格分析レポート</li>
                <li>4次元スコア表示</li>
                <li>学習スタイルアドバイス</li>
                <li>強み・弱み分析</li>
              </ul>
              <button
                className="pricing-cta"
                onClick={() => router.push('/pricing?trial=true')}
              >
                ✨ 無料体験で今すぐ読む
              </button>
            </div>

            {/* Premium (highlighted) */}
            <div className="pricing-card pricing-card-popular">
              <div className="popular-badge">人気</div>
              <div className="pricing-card-header">
                <h3 className="pricing-name">プレミアム</h3>
                <div className="pricing-price">
                  <span className="price-original">¥1,000</span>
                  <span className="price-trial">無料体験</span>
                </div>
              </div>
              <ul className="pricing-features">
                <li>全ベーシック機能</li>
                <li>ベイズ確率分析</li>
                <li>信頼度レベル表示</li>
                <li>詳細な成長アドバイス</li>
                <li>友達相性分析</li>
              </ul>
              <button
                className="pricing-cta pricing-cta-popular"
                onClick={() => router.push('/pricing?trial=true')}
              >
                ✨ 無料体験で今すぐ読む
              </button>
            </div>

            {/* Family */}
            <div className="pricing-card">
              <div className="pricing-card-header">
                <h3 className="pricing-name">ファミリー</h3>
                <div className="pricing-price">
                  <span className="price-original">¥1,500</span>
                  <span className="price-trial">無料体験</span>
                </div>
              </div>
              <ul className="pricing-features">
                <li>全プレミアム機能</li>
                <li>家族全員分析</li>
                <li>親子相性レポート</li>
                <li>兄弟姉妹相性分析</li>
                <li>PDFレポート出力</li>
              </ul>
              <button
                className="pricing-cta"
                onClick={() => router.push('/pricing?trial=true')}
              >
                ✨ 無料体験で今すぐ読む
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ========== 6. Compatibility Showcase (EXISTING) ========== */}
      <section className="compatibility-showcase-section">
        <div className="container">
          <div className="showcase-header">
            <h2 className="showcase-title">
              💕 MBTI相性分析プレビュー
            </h2>
            <p className="showcase-subtitle">
              あなたと最も相性が良いタイプと難しいタイプをプレビューしましょう
            </p>
          </div>

          <div className="compatibility-examples">
            <div className="example-card best-match-example">
              <div className="example-header">
                <h3 className="example-title">💖 相性抜群の例</h3>
                <p className="example-subtitle">INTJ × ENFP の組み合わせ</p>
              </div>
              <div className="mbti-cards">
                <div className="mbti-card intj-card">
                  <div className="mbti-type-label">INTJ</div>
                  <div className="mbti-name-label">建築家タイプ</div>
                  <div className="mbti-traits">
                    <span className="trait">戦略的思考</span>
                    <span className="trait">独立心</span>
                    <span className="trait">長期計画力</span>
                  </div>
                </div>
                <div className="compatibility-indicator">
                  <div className="heart-icon">💖</div>
                  <div className="compatibility-text">相性抜群</div>
                </div>
                <div className="mbti-card enfp-card">
                  <div className="mbti-type-label">ENFP</div>
                  <div className="mbti-name-label">広報運動家タイプ</div>
                  <div className="mbti-traits">
                    <span className="trait">情熱的</span>
                    <span className="trait">創造力</span>
                    <span className="trait">社交的</span>
                  </div>
                </div>
              </div>
              <div className="compatibility-reason">
                <p>体系的なINTJと創造的なENFPは互いの強みを補い合い、深い理解に基づいた関係を築きます。</p>
              </div>
            </div>

            <div className="example-card challenging-match-example">
              <div className="example-header">
                <h3 className="example-title">💛 理解が必要な相性の例</h3>
                <p className="example-subtitle">INTJ × ESFJ の組み合わせ</p>
              </div>
              <div className="mbti-cards">
                <div className="mbti-card intj-card">
                  <div className="mbti-type-label">INTJ</div>
                  <div className="mbti-name-label">建築家タイプ</div>
                  <div className="mbti-traits">
                    <span className="trait">論理的</span>
                    <span className="trait">独立心</span>
                    <span className="trait">体系的</span>
                  </div>
                </div>
                <div className="compatibility-indicator challenging">
                  <div className="heart-icon">💛</div>
                  <div className="compatibility-text">努力が必要</div>
                </div>
                <div className="mbti-card esfj-card">
                  <div className="mbti-type-label">ESFJ</div>
                  <div className="mbti-name-label">領事タイプ</div>
                  <div className="mbti-traits">
                    <span className="trait">思いやり</span>
                    <span className="trait">社交的</span>
                    <span className="trait">協調性</span>
                  </div>
                </div>
              </div>
              <div className="compatibility-reason">
                <p>アプローチは異なりますが、お互いの理解と思いやりによってバランスの取れた関係を築くことができます。</p>
              </div>
            </div>
          </div>

          <div className="showcase-cta">
            <button
              onClick={handleStartTest}
              className="showcase-cta-button"
            >
              <span>🎯</span>
              MBTIの相性を診断する
            </button>
          </div>
        </div>
      </section>

      {/* ========== 7. Sample Question (UPDATED to 5-point Likert) ========== */}
      <section className="sample-section">
        <div className="container">
          <div className="sample-card">
            <div className="sample-header">
              <h3 className="sample-title">
                {t('landing.questions.title')}
              </h3>
              <span className="sample-v2-tag">v2.0 新形式</span>
            </div>
            <div className="sample-content">
              <div className="sample-question">
                <h4 className="question-label">
                  {t('landing.questions.example')}
                </h4>
                <p className="question-text">
                  {t('landing.questions.sample')}
                </p>
              </div>

              {/* v2.0 Likert Scale */}
              <div className="likert-scale">
                <div className="likert-labels-top">
                  <span className="likert-end-label">{t('landing.questions.choice1')}</span>
                  <span className="likert-end-label">{t('landing.questions.choice2')}</span>
                </div>
                <div className="likert-dots">
                  <div className="likert-dot-wrapper">
                    <div className="likert-dot likert-dot-lg likert-dot-active"></div>
                    <span className="likert-dot-label">完全にこっち!</span>
                  </div>
                  <div className="likert-dot-wrapper">
                    <div className="likert-dot likert-dot-md"></div>
                    <span className="likert-dot-label">少しこっち</span>
                  </div>
                  <div className="likert-dot-wrapper">
                    <div className="likert-dot likert-dot-sm"></div>
                    <span className="likert-dot-label">どちらも同じ</span>
                  </div>
                  <div className="likert-dot-wrapper">
                    <div className="likert-dot likert-dot-md"></div>
                    <span className="likert-dot-label">少しこっち</span>
                  </div>
                  <div className="likert-dot-wrapper">
                    <div className="likert-dot likert-dot-lg"></div>
                    <span className="likert-dot-label">完全にこっち!</span>
                  </div>
                </div>
                <div className="likert-track">
                  <div className="likert-track-fill"></div>
                </div>
              </div>

              <p className="likert-note">v2.0では5段階のリッカート尺度を採用し、より精密な性格分析を実現します</p>
            </div>
          </div>
        </div>
      </section>

      {/* ========== 8. SEO Content Section (UPDATED with v2.0 FAQ) ========== */}
      <section className="seo-content-section">
        <div className="container">
          <div className="seo-content">
            <h2 className="seo-content-title">こどもMBTI性格タイプテスト完全ガイド</h2>

            <div className="content-grid">
              <div className="content-block">
                <h3>💎 こどもMBTIとは何ですか？</h3>
                <p>こどもMBTIは6-16歳の子どもたちの独特な成長経験と発達段階を反映するために特別に開発された性格タイプテストです。一般的なMBTIとは違って、学校生活、友達関係、学習方法、感情発達など子どもたちが直面する特別な状況を考慮した心理分析を提供します。</p>
              </div>

              <div className="content-block">
                <h3>🎯 楽しい自己発見の旅</h3>
                <p>成長することはワクワクする冒険です！こどもMBTIを通じて自分の性格タイプを正確に理解し、子ども時代をより豊かで意味のあるものにする活動、趣味、友情を発見しましょう。若い心のためのパーソナライズされた成長ガイドを提供します。</p>
              </div>

              <div className="content-block">
                <h3>💕 子ども相性分析の科学的根拠</h3>
                <p>性格の違いを理解することで、子どもたちはより良い友情を築き、お互いに協力する方法を学ぶことができます。こどもMBTIは最も相性の良い友達や学習パートナーを見つけるのに役立ちます。児童発達心理学に基づいた信頼できる相性分析を提供します。</p>
              </div>
            </div>

            <div className="faq-section">
              <h3 className="faq-title">よくある質問 (FAQ)</h3>
              <div className="faq-list">
                <div className="faq-item">
                  <h4 className="faq-question">Q: こどもMBTIテストは本当に無料ですか？</h4>
                  <p className="faq-answer">A: はい、完全に無料です。お子様は登録や支払いなしで、すぐにテストを受けることができ、結果分析と友達マッチング情報もすべて無料で提供されます。</p>
                </div>

                <div className="faq-item">
                  <h4 className="faq-question">Q: 一般的なMBTIとこどもMBTIの違いは何ですか？</h4>
                  <p className="faq-answer">A: こどもMBTIは6-16歳の子どもたちの特別な成長段階を考慮します。学校生活、友情構築、学習方法の変化など、子ども特有の状況を反映した質問と解釈を提供します。</p>
                </div>

                <div className="faq-item">
                  <h4 className="faq-question">Q: テストにはどのくらい時間がかかりますか？</h4>
                  <p className="faq-answer">A: 約2分程度です。24の簡単で楽しい質問で構成されており、お子様が楽に完了できます。</p>
                </div>

                <div className="faq-item">
                  <h4 className="faq-question">Q: 結果はどのくらい正確ですか？</h4>
                  <p className="faq-answer">A: 児童心理学専門家と教育専門家が共同開発した検証済みのテストです。数千人の子ども参加者を通じて信頼性が確認されています。</p>
                </div>

                <div className="faq-item faq-item-v2">
                  <h4 className="faq-question">Q: v2.0の新機能は何ですか？</h4>
                  <p className="faq-answer">A: v2.0では3つの大きな進化があります。(1) <strong>次元別精密分析</strong> -- 4つの性格次元(E/I, S/N, T/F, J/P)それぞれの数値スコアを表示し、どの程度その傾向が強いかを可視化します。(2) <strong>ベイズ確率分析</strong> -- 回答パターンからAIが16タイプ全ての確率を算出し、最も可能性が高いタイプだけでなく、近いタイプも確認できます。(3) <strong>信頼度レベル</strong> -- 各次元の判定がどの程度確実かを「明確」「普通」「弱い」「境界線」で表示し、結果の信頼性を透明に示します。また、5段階リッカート尺度と年齢調整スコアリングにより、より精密な分析が可能になりました。</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========== 9. MBTI Grid (EXISTING) ========== */}
      <section className="internal-links-section">
        <div className="container">
          <div className="internal-links-header">
            <h2 className="internal-links-title">
              🔍 16種類のMBTI性格タイプを探索
            </h2>
            <p className="internal-links-subtitle">
              似たような性格のお子さんにはどのような特徴がありますか？
            </p>
          </div>

          <div className="mbti-grid">
            <div className="mbti-category analyst">
              <h3 className="category-title">💼 分析家グループ (NT)</h3>
              <div className="mbti-types">
                <a href="/result/intj" className="mbti-link intj">
                  <span className="mbti-code">INTJ</span>
                  <span className="mbti-name-text">建築家タイプ</span>
                  <span className="mbti-desc">体系的思考と独立した生活</span>
                </a>
                <a href="/result/intp" className="mbti-link intp">
                  <span className="mbti-code">INTP</span>
                  <span className="mbti-name-text">論理学者タイプ</span>
                  <span className="mbti-desc">分析的思考と知的好奇心</span>
                </a>
                <a href="/result/entj" className="mbti-link entj">
                  <span className="mbti-code">ENTJ</span>
                  <span className="mbti-name-text">指揮官タイプ</span>
                  <span className="mbti-desc">リーダーシップと挑戦精神</span>
                </a>
                <a href="/result/entp" className="mbti-link entp">
                  <span className="mbti-code">ENTP</span>
                  <span className="mbti-name-text">討論者タイプ</span>
                  <span className="mbti-desc">創造的思考と新たな挑戦</span>
                </a>
              </div>
            </div>

            <div className="mbti-category diplomat">
              <h3 className="category-title">🌈 外交官グループ (NF)</h3>
              <div className="mbti-types">
                <a href="/result/infj" className="mbti-link infj">
                  <span className="mbti-code">INFJ</span>
                  <span className="mbti-name-text">提唱者タイプ</span>
                  <span className="mbti-desc">深い洞察力と意味ある関係</span>
                </a>
                <a href="/result/infp" className="mbti-link infp">
                  <span className="mbti-code">INFP</span>
                  <span className="mbti-name-text">仲介者タイプ</span>
                  <span className="mbti-desc">価値観に忠実な自由な精神</span>
                </a>
                <a href="/result/enfj" className="mbti-link enfj">
                  <span className="mbti-code">ENFJ</span>
                  <span className="mbti-name-text">主人公タイプ</span>
                  <span className="mbti-desc">他者への思いやりと社会貢献</span>
                </a>
                <a href="/result/enfp" className="mbti-link enfp">
                  <span className="mbti-code">ENFP</span>
                  <span className="mbti-name-text">広報運動家タイプ</span>
                  <span className="mbti-desc">情熱的でポジティブなエネルギー</span>
                </a>
              </div>
            </div>

            <div className="mbti-category sentinel">
              <h3 className="category-title">🛡️ 番人グループ (SJ)</h3>
              <div className="mbti-types">
                <a href="/result/istj" className="mbti-link istj">
                  <span className="mbti-code">ISTJ</span>
                  <span className="mbti-name-text">管理者タイプ</span>
                  <span className="mbti-desc">責任感と体系的な生活</span>
                </a>
                <a href="/result/isfj" className="mbti-link isfj">
                  <span className="mbti-code">ISFJ</span>
                  <span className="mbti-name-text">擁護者タイプ</span>
                  <span className="mbti-desc">献身的で温かい思いやり</span>
                </a>
                <a href="/result/estj" className="mbti-link estj">
                  <span className="mbti-code">ESTJ</span>
                  <span className="mbti-name-text">幹部タイプ</span>
                  <span className="mbti-desc">効率性と組織力</span>
                </a>
                <a href="/result/esfj" className="mbti-link esfj">
                  <span className="mbti-code">ESFJ</span>
                  <span className="mbti-name-text">領事タイプ</span>
                  <span className="mbti-desc">温かい社交性と思いやり</span>
                </a>
              </div>
            </div>

            <div className="mbti-category explorer">
              <h3 className="category-title">🎭 探検家グループ (SP)</h3>
              <div className="mbti-types">
                <a href="/result/istp" className="mbti-link istp">
                  <span className="mbti-code">ISTP</span>
                  <span className="mbti-name-text">巨匠タイプ</span>
                  <span className="mbti-desc">実践的で論理的なアプローチ</span>
                </a>
                <a href="/result/isfp" className="mbti-link isfp">
                  <span className="mbti-code">ISFP</span>
                  <span className="mbti-name-text">冒険家タイプ</span>
                  <span className="mbti-desc">芸術的感覚と自由な精神</span>
                </a>
                <a href="/result/estp" className="mbti-link estp">
                  <span className="mbti-code">ESTP</span>
                  <span className="mbti-name-text">起業家タイプ</span>
                  <span className="mbti-desc">今を楽しむアクティブな生活</span>
                </a>
                <a href="/result/esfp" className="mbti-link esfp">
                  <span className="mbti-code">ESFP</span>
                  <span className="mbti-name-text">エンターテイナータイプ</span>
                  <span className="mbti-desc">楽しさと社交的な活動を楽しむ</span>
                </a>
              </div>
            </div>
          </div>

          <div className="related-links">
            <h3 className="related-title">子供の生活関連情報</h3>
            <div className="related-grid">
              <a href="/mbti-compatibility" className="related-link">
                <span className="related-icon">💕</span>
                <span className="related-text">MBTI相性分析ガイド</span>
              </a>
              <a href="/children-lifestyle" className="related-link">
                <span className="related-icon">🌿</span>
                <span className="related-text">子供の日常生活のヒント</span>
              </a>
              <a href="/future-planning" className="related-link">
                <span className="related-icon">🏡</span>
                <span className="related-text">将来の夢と目標設定</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ========== 10. Final CTA (UPDATED) ========== */}
      <section className="final-cta-section">
        <div className="container">
          <div className="final-cta-content">
            <h2 className="final-cta-title">
              v2.0の精密分析を無料で体験しよう
            </h2>
            <p className="final-cta-description">
              AI精密分析エンジンが、お子さまの本当の性格を科学的に解明します
            </p>
            <button
              onClick={handleStartTest}
              disabled={isStarting}
              className={`final-cta-button ${isStarting ? 'final-cta-loading' : ''}`}
            >
              <span className="final-cta-icon">✨</span>
              <span className="final-cta-text">
                {isStarting ? 'テスト開始中...' : '無料 v2.0 MBTIテスト開始'}
              </span>
            </button>
            <div className="final-guarantees">
              <span className="guarantee-item">✅ 完全無料</span>
              <span className="guarantee-item">✅ 2分で完了</span>
              <span className="guarantee-item">✅ 即時結果表示</span>
              <span className="guarantee-item">✅ プライバシー保護</span>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="site-footer">
        <div className="footer-links">
          <a href="/tokusho">特定商取引法に基づく表記</a>
          <span className="footer-divider">|</span>
          <a href="/privacy">プライバシーポリシー</a>
          <span className="footer-divider">|</span>
          <a href="/legal">利用規約</a>
          <span className="footer-divider">|</span>
          <a href="mailto:childmbti@gmail.com">お問い合わせ</a>
        </div>
        <p className="footer-copyright">© 2024 こどもMBTI. All rights reserved.</p>
      </footer>

      {/* V2 Launch Popup is rendered inside hero section */}

      <style jsx>{`
        .landing-container {
          min-height: 100vh;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        }

        .container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 20px;
        }

        /* ===========================
           Hero Section
           =========================== */
        .hero-section {
          position: relative;
          min-height: 100vh;
          display: flex;
          align-items: center;
          overflow: hidden;
        }

        .hero-background {
          position: absolute;
          inset: 0;
          z-index: 0;
        }

        .hero-gradient {
          position: absolute;
          inset: 0;
          background: linear-gradient(135deg,
            rgba(102, 126, 234, 0.9) 0%,
            rgba(118, 75, 162, 0.9) 100%);
        }

        .floating-elements {
          position: absolute;
          inset: 0;
        }

        .floating-circle {
          position: absolute;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.1);
          animation: float 6s ease-in-out infinite;
        }

        .circle-1 {
          width: 300px;
          height: 300px;
          top: 10%;
          right: 10%;
          animation-delay: 0s;
        }

        .circle-2 {
          width: 200px;
          height: 200px;
          bottom: 20%;
          left: 15%;
          animation-delay: 2s;
        }

        .circle-3 {
          width: 150px;
          height: 150px;
          top: 60%;
          right: 25%;
          animation-delay: 4s;
        }

        @keyframes float {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-20px) rotate(180deg); }
        }

        .top-nav-wrapper {
          position: relative;
          z-index: 999999;
          display: flex;
          justify-content: flex-end;
          align-items: center;
          gap: 12px;
          padding: 24px 0;
        }

        .auth-nav-button {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 8px 16px;
          background: rgba(255, 255, 255, 0.2);
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255, 255, 255, 0.3);
          border-radius: 50px;
          color: white;
          font-size: 14px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.3s ease;
          white-space: nowrap;
        }

        .auth-nav-button:hover {
          background: rgba(255, 255, 255, 0.35);
          transform: translateY(-1px);
        }

        .auth-avatar {
          width: 24px;
          height: 24px;
          border-radius: 50%;
          object-fit: cover;
        }

        .auth-icon {
          font-size: 16px;
        }

        .hero-content {
          position: relative;
          z-index: 10;
          text-align: center;
          max-width: 800px;
          margin: 0 auto;
          padding: 40px 0;
        }

        .hero-badge {
          display: inline-block;
          background: rgba(255, 255, 255, 0.2);
          border: 1px solid rgba(255, 255, 255, 0.3);
          border-radius: 50px;
          padding: 12px 24px;
          margin-bottom: 32px;
          backdrop-filter: blur(10px);
        }

        .badge-text {
          color: white;
          font-size: 16px;
          font-weight: 600;
        }

        .hero-title {
          font-size: clamp(2.5rem, 7vw, 5rem);
          font-weight: 800;
          color: white;
          margin: 0 0 24px 0;
          line-height: 1.1;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 16px;
          flex-wrap: wrap;
        }

        .title-highlight {
          background: linear-gradient(45deg, #FFD700, #FFA500, #FF6B6B);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .v2-badge {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 6px 16px;
          background: linear-gradient(135deg, #FFD700, #FFA500);
          border-radius: 12px;
          font-size: 18px;
          font-weight: 900;
          color: #1a1a2e;
          -webkit-text-fill-color: #1a1a2e;
          letter-spacing: 0.02em;
          box-shadow: 0 4px 16px rgba(255, 215, 0, 0.4);
          animation: badgePulse 2s ease-in-out infinite;
        }

        @keyframes badgePulse {
          0%, 100% { box-shadow: 0 4px 16px rgba(255, 215, 0, 0.4); }
          50% { box-shadow: 0 4px 24px rgba(255, 215, 0, 0.7); }
        }

        .hero-tagline {
          font-size: clamp(1.1rem, 3.5vw, 1.5rem);
          color: rgba(255, 255, 255, 0.9);
          margin: 0 0 24px 0;
          font-weight: 500;
          line-height: 1.4;
        }

        .hero-description {
          font-size: clamp(1rem, 3vw, 1.25rem);
          color: rgba(255, 255, 255, 0.8);
          margin: 0 0 32px 0;
          line-height: 1.6;
          max-width: 600px;
          margin-left: auto;
          margin-right: auto;
        }

        .hero-seo-hook {
          margin: 24px 0;
          padding: 20px;
          background: rgba(255, 255, 255, 0.1);
          backdrop-filter: blur(10px);
          border-radius: 16px;
          border: 1px solid rgba(255, 255, 255, 0.2);
          text-align: center;
        }

        .seo-hook-main {
          font-size: 18px;
          color: white;
          margin-bottom: 12px;
          line-height: 1.5;
        }

        .seo-hook-sub {
          font-size: 16px;
          color: rgba(255, 255, 255, 0.9);
          margin: 0;
          line-height: 1.6;
        }

        .cta-section {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 24px;
        }

        .cta-buttons-row {
          display: flex;
          gap: 16px;
          flex-wrap: wrap;
          justify-content: center;
        }

        .cta-button {
          display: flex;
          align-items: center;
          gap: 12px;
          background: linear-gradient(45deg, #FF6B6B, #4ECDC4);
          color: white;
          border: none;
          border-radius: 16px;
          padding: 20px 40px;
          font-size: 20px;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.3s ease;
          box-shadow: 0 8px 25px rgba(255, 107, 107, 0.4);
          transform: translateY(0);
          min-width: 280px;
          justify-content: center;
        }

        .cta-button:hover {
          transform: translateY(-4px);
          box-shadow: 0 12px 35px rgba(255, 107, 107, 0.6);
        }

        .cta-button:disabled {
          opacity: 0.8;
          cursor: not-allowed;
          transform: translateY(0);
        }

        .cta-button-secondary {
          display: flex;
          align-items: center;
          gap: 12px;
          background: rgba(255, 255, 255, 0.15);
          backdrop-filter: blur(10px);
          color: white;
          border: 2px solid rgba(255, 255, 255, 0.3);
          border-radius: 16px;
          padding: 18px 32px;
          font-size: 17px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          min-width: 280px;
          justify-content: center;
        }

        .cta-button-secondary:hover {
          background: rgba(255, 255, 255, 0.25);
          transform: translateY(-2px);
          border-color: rgba(255, 255, 255, 0.5);
        }

        .cta-icon {
          font-size: 24px;
        }

        .loading-spinner {
          margin-left: 8px;
        }

        .spinner {
          width: 20px;
          height: 20px;
          border: 2px solid rgba(255, 255, 255, 0.3);
          border-top: 2px solid white;
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }

        .trust-indicators {
          display: flex;
          gap: 32px;
          flex-wrap: wrap;
          justify-content: center;
        }

        .trust-item {
          display: flex;
          align-items: center;
          gap: 8px;
          color: rgba(255, 255, 255, 0.9);
          font-size: 14px;
          font-weight: 600;
        }

        .trust-icon {
          font-size: 16px;
        }

        /* ===========================
           SEO Header
           =========================== */
        .seo-header {
          position: absolute;
          top: 0;
          left: 0;
        }

        .visually-hidden {
          position: absolute;
          width: 1px;
          height: 1px;
          padding: 0;
          margin: -1px;
          overflow: hidden;
          clip: rect(0, 0, 0, 0);
          white-space: nowrap;
          border: 0;
        }

        /* ===========================
           v2.0 Launch Banner
           =========================== */
        .launch-banner {
          background: linear-gradient(135deg, #FFD700, #FFA500, #FF6B6B);
          padding: 0;
          position: relative;
          overflow: hidden;
        }

        .launch-banner-inner {
          max-width: 1200px;
          margin: 0 auto;
          padding: 24px 20px;
          text-align: center;
          position: relative;
        }

        .launch-sparkles {
          position: absolute;
          inset: 0;
          pointer-events: none;
          overflow: hidden;
        }

        .sparkle {
          position: absolute;
          color: rgba(255, 255, 255, 0.6);
          font-size: 16px;
          animation: sparkleFloat 3s ease-in-out infinite;
        }

        .sparkle-1 { top: 20%; left: 10%; animation-delay: 0s; }
        .sparkle-2 { top: 40%; right: 15%; animation-delay: 0.7s; }
        .sparkle-3 { bottom: 20%; left: 25%; animation-delay: 1.4s; }
        .sparkle-4 { bottom: 30%; right: 8%; animation-delay: 2.1s; }

        @keyframes sparkleFloat {
          0%, 100% { opacity: 0.4; transform: translateY(0) scale(1); }
          50% { opacity: 1; transform: translateY(-8px) scale(1.3); }
        }

        .launch-content {
          position: relative;
          z-index: 1;
        }

        .launch-main {
          font-size: clamp(1.1rem, 3vw, 1.5rem);
          font-weight: 800;
          color: #1a1a2e;
          margin: 0 0 6px;
          letter-spacing: -0.01em;
        }

        .launch-sub {
          font-size: clamp(0.9rem, 2vw, 1.1rem);
          font-weight: 600;
          color: rgba(26, 26, 46, 0.75);
          margin: 0;
        }

        /* ===========================
           Features Section
           =========================== */
        .features-section {
          background: white;
          padding: 100px 0;
        }

        .features-header {
          text-align: center;
          margin-bottom: 80px;
        }

        .features-title {
          font-size: clamp(2rem, 5vw, 3rem);
          font-weight: 800;
          color: #1F2937;
          margin: 0 0 16px 0;
        }

        .features-subtitle {
          font-size: clamp(1rem, 3vw, 1.25rem);
          color: #6B7280;
          margin: 0;
          line-height: 1.6;
        }

        .seo-benefits {
          margin-top: 40px;
          padding: 32px;
          background: rgba(102, 126, 234, 0.05);
          border-radius: 16px;
          border-left: 4px solid #667eea;
        }

        .seo-benefits-title {
          font-size: 24px;
          font-weight: 700;
          color: #1F2937;
          margin-bottom: 20px;
        }

        .benefits-list {
          list-style: none;
          padding: 0;
          margin: 0;
        }

        .benefits-list li {
          font-size: 16px;
          color: #374151;
          margin-bottom: 12px;
          line-height: 1.6;
        }

        .features-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 32px;
        }

        .feature-card {
          background: white;
          border-radius: 24px;
          padding: 40px 32px;
          box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
          border: 1px solid #F3F4F6;
          transition: all 0.3s ease;
          text-align: center;
        }

        .feature-card:hover {
          transform: translateY(-8px);
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.15);
        }

        .card-1 { border-top: 4px solid #FF6B6B; }
        .card-2 { border-top: 4px solid #4ECDC4; }
        .card-3 { border-top: 4px solid #45B7D1; }
        .card-4 { border-top: 4px solid #96CEB4; }

        .feature-icon {
          width: 80px;
          height: 80px;
          background: linear-gradient(45deg, #F8FAFC, #E2E8F0);
          border-radius: 20px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 24px auto;
          font-size: 36px;
        }

        .feature-title {
          font-size: 24px;
          font-weight: 700;
          color: #1F2937;
          margin: 0 0 16px 0;
        }

        .feature-description {
          font-size: 16px;
          color: #6B7280;
          line-height: 1.6;
          margin: 0 0 12px 0;
        }

        .feature-v2-note {
          font-size: 13px;
          color: #667eea;
          font-weight: 600;
          margin: 0;
          padding: 8px 12px;
          background: rgba(102, 126, 234, 0.06);
          border-radius: 8px;
          display: inline-block;
        }

        /* ===========================
           Free Trial / Pricing Section
           =========================== */
        .trial-section {
          background: linear-gradient(180deg, #F8FAFC 0%, white 100%);
          padding: 100px 0;
        }

        .trial-header {
          text-align: center;
          margin-bottom: 60px;
        }

        .trial-title {
          font-size: clamp(2rem, 5vw, 3rem);
          font-weight: 800;
          color: #1F2937;
          margin: 0 0 12px;
        }

        .trial-subtitle {
          font-size: clamp(1rem, 2.5vw, 1.2rem);
          color: #667eea;
          font-weight: 600;
          margin: 0;
        }

        .pricing-cards {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 28px;
          max-width: 960px;
          margin: 0 auto;
          align-items: start;
        }

        .pricing-card {
          background: white;
          border-radius: 20px;
          padding: 32px 24px;
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
          border: 2px solid #E5E7EB;
          transition: all 0.3s ease;
          position: relative;
        }

        .pricing-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 16px 40px rgba(0, 0, 0, 0.12);
        }

        .pricing-card-popular {
          border-color: #667eea;
          box-shadow: 0 12px 32px rgba(102, 126, 234, 0.2);
          transform: scale(1.04);
        }

        .pricing-card-popular:hover {
          transform: scale(1.04) translateY(-4px);
        }

        .popular-badge {
          position: absolute;
          top: -12px;
          left: 50%;
          transform: translateX(-50%);
          background: linear-gradient(135deg, #667eea, #764ba2);
          color: white;
          font-size: 13px;
          font-weight: 700;
          padding: 4px 20px;
          border-radius: 50px;
          letter-spacing: 0.05em;
        }

        .pricing-card-header {
          text-align: center;
          margin-bottom: 24px;
          padding-bottom: 24px;
          border-bottom: 1px solid #F3F4F6;
        }

        .pricing-name {
          font-size: 22px;
          font-weight: 700;
          color: #1F2937;
          margin: 0 0 12px;
        }

        .pricing-price {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 4px;
        }

        .price-original {
          font-size: 18px;
          color: #9CA3AF;
          text-decoration: line-through;
        }

        .price-trial {
          font-size: 28px;
          font-weight: 900;
          background: linear-gradient(135deg, #667eea, #764ba2);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .pricing-features {
          list-style: none;
          padding: 0;
          margin: 0 0 28px;
        }

        .pricing-features li {
          font-size: 14px;
          color: #374151;
          padding: 8px 0;
          border-bottom: 1px solid #F9FAFB;
          line-height: 1.5;
        }

        .pricing-features li::before {
          content: '✓ ';
          color: #10B981;
          font-weight: 700;
        }

        .pricing-cta {
          width: 100%;
          padding: 14px 20px;
          background: white;
          color: #667eea;
          border: 2px solid #667eea;
          border-radius: 12px;
          font-size: 15px;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .pricing-cta:hover {
          background: rgba(102, 126, 234, 0.06);
          transform: translateY(-1px);
        }

        .pricing-cta-popular {
          background: linear-gradient(135deg, #667eea, #764ba2);
          color: white;
          border-color: transparent;
          box-shadow: 0 4px 16px rgba(102, 126, 234, 0.3);
        }

        .pricing-cta-popular:hover {
          background: linear-gradient(135deg, #5a6fd6, #6a3f96);
          box-shadow: 0 6px 20px rgba(102, 126, 234, 0.4);
        }

        /* ===========================
           Compatibility Showcase Section
           =========================== */
        .compatibility-showcase-section {
          padding: 80px 0;
          background: linear-gradient(180deg, white 0%, #F8FAFC 100%);
        }

        .showcase-header {
          text-align: center;
          margin-bottom: 60px;
        }

        .showcase-title {
          font-size: 36px;
          font-weight: 800;
          color: #1F2937;
          margin-bottom: 16px;
        }

        .showcase-subtitle {
          font-size: 18px;
          color: #6B7280;
          margin: 0;
          line-height: 1.6;
        }

        .compatibility-examples {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(500px, 1fr));
          gap: 40px;
          margin-bottom: 60px;
        }

        .example-card {
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(20px);
          border-radius: 24px;
          padding: 32px;
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
          border: 1px solid rgba(255, 255, 255, 0.3);
          transition: transform 0.3s ease;
        }

        .example-card:hover {
          transform: translateY(-8px);
        }

        .example-header {
          text-align: center;
          margin-bottom: 24px;
        }

        .example-title {
          font-size: 24px;
          font-weight: 700;
          background: linear-gradient(135deg, #667eea, #764ba2);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          margin-bottom: 8px;
        }

        .example-subtitle {
          font-size: 16px;
          color: #6B7280;
          margin: 0;
        }

        .mbti-cards {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 24px;
          gap: 16px;
        }

        .mbti-card {
          flex: 1;
          background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
          border-radius: 16px;
          padding: 20px;
          text-align: center;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
        }

        .mbti-type-label {
          font-size: 24px;
          font-weight: 900;
          background: linear-gradient(135deg, #667eea, #764ba2);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          margin-bottom: 8px;
        }

        .mbti-name-label {
          font-size: 16px;
          color: #374151;
          font-weight: 600;
          margin-bottom: 12px;
        }

        .mbti-traits {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
          justify-content: center;
        }

        .trait {
          font-size: 12px;
          background: rgba(102, 126, 234, 0.1);
          color: #667eea;
          padding: 4px 8px;
          border-radius: 12px;
          font-weight: 500;
        }

        .compatibility-indicator {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-width: 120px;
        }

        .heart-icon {
          font-size: 32px;
          margin-bottom: 8px;
        }

        .compatibility-text {
          font-size: 14px;
          font-weight: 600;
          color: #374151;
          text-align: center;
        }

        .compatibility-indicator.challenging .compatibility-text {
          color: #D97706;
        }

        .compatibility-reason {
          padding: 16px;
          background: rgba(102, 126, 234, 0.05);
          border-radius: 12px;
          border-left: 4px solid #667eea;
        }

        .compatibility-reason p {
          font-size: 14px;
          color: #374151;
          line-height: 1.6;
          margin: 0;
        }

        .showcase-cta {
          text-align: center;
        }

        .showcase-cta-button {
          display: inline-flex;
          align-items: center;
          gap: 12px;
          padding: 16px 32px;
          background: linear-gradient(135deg, #667eea, #764ba2);
          color: white;
          border: none;
          border-radius: 50px;
          font-size: 18px;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.3s ease;
          box-shadow: 0 8px 25px rgba(102, 126, 234, 0.3);
        }

        .showcase-cta-button:hover {
          transform: translateY(-2px);
          box-shadow: 0 12px 35px rgba(102, 126, 234, 0.4);
        }

        /* ===========================
           Sample Question Section (v2.0 Likert)
           =========================== */
        .sample-section {
          background: #F8FAFC;
          padding: 100px 0;
        }

        .sample-card {
          background: white;
          border-radius: 24px;
          overflow: hidden;
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
          max-width: 800px;
          margin: 0 auto;
        }

        .sample-header {
          background: linear-gradient(45deg, #667eea, #764ba2);
          padding: 32px 40px;
          text-align: center;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 16px;
          flex-wrap: wrap;
        }

        .sample-title {
          color: white;
          font-size: 28px;
          font-weight: 700;
          margin: 0;
        }

        .sample-v2-tag {
          display: inline-block;
          background: rgba(255, 215, 0, 0.2);
          border: 1px solid rgba(255, 215, 0, 0.4);
          color: #FFD700;
          font-size: 13px;
          font-weight: 700;
          padding: 4px 12px;
          border-radius: 50px;
        }

        .sample-content {
          padding: 40px;
        }

        .sample-question {
          margin-bottom: 32px;
        }

        .question-label {
          color: #4F46E5;
          font-size: 16px;
          font-weight: 600;
          margin: 0 0 12px 0;
        }

        .question-text {
          font-size: 20px;
          font-weight: 600;
          color: #1F2937;
          margin: 0;
          line-height: 1.5;
        }

        /* Likert Scale */
        .likert-scale {
          padding: 24px 0;
        }

        .likert-labels-top {
          display: flex;
          justify-content: space-between;
          margin-bottom: 20px;
        }

        .likert-end-label {
          font-size: 13px;
          color: #6B7280;
          font-weight: 500;
          max-width: 40%;
          line-height: 1.4;
        }

        .likert-dots {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          position: relative;
          padding: 0 8px;
        }

        .likert-dot-wrapper {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 10px;
          flex: 1;
        }

        .likert-dot {
          border-radius: 50%;
          border: 3px solid #E5E7EB;
          background: white;
          transition: all 0.3s ease;
          cursor: pointer;
          position: relative;
          z-index: 2;
        }

        .likert-dot:hover {
          border-color: #667eea;
          box-shadow: 0 0 0 4px rgba(102, 126, 234, 0.15);
        }

        .likert-dot-lg {
          width: 40px;
          height: 40px;
        }

        .likert-dot-md {
          width: 32px;
          height: 32px;
        }

        .likert-dot-sm {
          width: 26px;
          height: 26px;
        }

        .likert-dot-active {
          background: linear-gradient(135deg, #667eea, #764ba2);
          border-color: #667eea;
          box-shadow: 0 0 0 4px rgba(102, 126, 234, 0.2);
        }

        .likert-dot-label {
          font-size: 11px;
          color: #9CA3AF;
          text-align: center;
          white-space: nowrap;
        }

        .likert-track {
          height: 3px;
          background: #E5E7EB;
          border-radius: 2px;
          margin: -34px 28px 0 28px;
          position: relative;
          z-index: 1;
        }

        .likert-track-fill {
          height: 100%;
          width: 20%;
          background: linear-gradient(90deg, #667eea, #764ba2);
          border-radius: 2px;
        }

        .likert-note {
          font-size: 13px;
          color: #9CA3AF;
          text-align: center;
          margin: 28px 0 0;
          line-height: 1.5;
        }

        /* ===========================
           SEO Content Section
           =========================== */
        .seo-content-section {
          background: #F8FAFC;
          padding: 100px 0;
        }

        .seo-content-title {
          font-size: clamp(2rem, 5vw, 3rem);
          font-weight: 800;
          color: #1F2937;
          text-align: center;
          margin-bottom: 60px;
        }

        .content-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
          gap: 40px;
          margin-bottom: 80px;
        }

        .content-block {
          background: white;
          padding: 32px;
          border-radius: 16px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
          border-left: 4px solid #667eea;
        }

        .content-block h3 {
          font-size: 24px;
          font-weight: 700;
          color: #1F2937;
          margin-bottom: 16px;
        }

        .content-block p {
          font-size: 16px;
          color: #374151;
          line-height: 1.7;
          margin: 0;
        }

        .faq-section {
          background: white;
          padding: 40px;
          border-radius: 16px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
        }

        .faq-title {
          font-size: 32px;
          font-weight: 800;
          color: #1F2937;
          text-align: center;
          margin-bottom: 40px;
        }

        .faq-list {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        .faq-item {
          padding: 24px;
          background: #F8FAFC;
          border-radius: 12px;
          border-left: 4px solid #667eea;
        }

        .faq-item-v2 {
          border-left-color: #FFD700;
          background: linear-gradient(135deg, #FFFDF0, #FFF8E7);
        }

        .faq-question {
          font-size: 18px;
          font-weight: 700;
          color: #1F2937;
          margin-bottom: 12px;
        }

        .faq-answer {
          font-size: 16px;
          color: #374151;
          line-height: 1.6;
          margin: 0;
        }

        /* ===========================
           MBTI Grid / Internal Links
           =========================== */
        .internal-links-section {
          background: #F8FAFC;
          padding: 100px 0;
        }

        .internal-links-header {
          text-align: center;
          margin-bottom: 60px;
        }

        .internal-links-title {
          font-size: clamp(2rem, 5vw, 3rem);
          font-weight: 800;
          color: #1F2937;
          margin-bottom: 16px;
        }

        .internal-links-subtitle {
          font-size: 18px;
          color: #6B7280;
          margin: 0;
          line-height: 1.6;
        }

        .mbti-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 40px;
          margin-bottom: 80px;
        }

        .mbti-category {
          background: white;
          border-radius: 20px;
          padding: 32px;
          box-shadow: 0 10px 25px rgba(0, 0, 0, 0.08);
          border: 1px solid #E5E7EB;
          transition: all 0.3s ease;
        }

        .mbti-category:hover {
          transform: translateY(-4px);
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.12);
        }

        .mbti-category.analyst { border-top: 4px solid #8B5CF6; }
        .mbti-category.diplomat { border-top: 4px solid #F59E0B; }
        .mbti-category.sentinel { border-top: 4px solid #3B82F6; }
        .mbti-category.explorer { border-top: 4px solid #10B981; }

        .category-title {
          font-size: 20px;
          font-weight: 700;
          color: #1F2937;
          margin-bottom: 24px;
          text-align: center;
        }

        .mbti-types {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .mbti-link {
          display: flex;
          flex-direction: column;
          gap: 4px;
          padding: 16px;
          background: #F8FAFC;
          border: 1px solid #E5E7EB;
          border-radius: 12px;
          text-decoration: none;
          transition: all 0.3s ease;
          color: inherit;
        }

        .mbti-link:hover {
          background: linear-gradient(135deg, rgba(102, 126, 234, 0.05), rgba(118, 75, 162, 0.05));
          border-color: #667eea;
          transform: translateX(4px);
        }

        .mbti-code {
          font-size: 18px;
          font-weight: 900;
          background: linear-gradient(135deg, #667eea, #764ba2);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .mbti-name-text {
          font-size: 14px;
          font-weight: 600;
          color: #374151;
        }

        .mbti-desc {
          font-size: 12px;
          color: #6B7280;
          line-height: 1.4;
        }

        .related-links {
          text-align: center;
        }

        .related-title {
          font-size: 28px;
          font-weight: 700;
          color: #1F2937;
          margin-bottom: 32px;
        }

        .related-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 24px;
          max-width: 800px;
          margin: 0 auto;
        }

        .related-link {
          display: flex;
          align-items: center;
          gap: 16px;
          padding: 24px;
          background: white;
          border: 2px solid #E5E7EB;
          border-radius: 16px;
          text-decoration: none;
          color: inherit;
          transition: all 0.3s ease;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
        }

        .related-link:hover {
          border-color: #667eea;
          transform: translateY(-2px);
          box-shadow: 0 8px 25px rgba(102, 126, 234, 0.15);
        }

        .related-icon {
          font-size: 24px;
          flex-shrink: 0;
        }

        .related-text {
          font-size: 16px;
          font-weight: 600;
          color: #374151;
        }

        /* ===========================
           Final CTA Section
           =========================== */
        .final-cta-section {
          background: linear-gradient(135deg, #1F2937 0%, #374151 100%);
          padding: 100px 0;
          text-align: center;
        }

        .final-cta-title {
          font-size: clamp(1.5rem, 4vw, 2.5rem);
          font-weight: 700;
          color: white;
          margin: 0 0 20px 0;
          line-height: 1.3;
        }

        .final-cta-description {
          font-size: 20px;
          color: rgba(255, 255, 255, 0.8);
          margin-bottom: 40px;
          line-height: 1.5;
        }

        .final-guarantees {
          display: flex;
          justify-content: center;
          gap: 24px;
          margin-top: 24px;
          flex-wrap: wrap;
        }

        .guarantee-item {
          font-size: 14px;
          color: rgba(255, 255, 255, 0.9);
          font-weight: 600;
        }

        .final-cta-button {
          display: inline-flex;
          align-items: center;
          gap: 12px;
          background: linear-gradient(45deg, #F59E0B, #EAB308);
          color: white;
          border: none;
          border-radius: 16px;
          padding: 20px 40px;
          font-size: 20px;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.3s ease;
          box-shadow: 0 8px 25px rgba(245, 158, 11, 0.4);
        }

        .final-cta-button:hover {
          transform: translateY(-4px);
          box-shadow: 0 12px 35px rgba(245, 158, 11, 0.6);
        }

        .final-cta-icon {
          font-size: 24px;
        }

        /* ===========================
           Footer
           =========================== */
        .site-footer {
          background: #1F2937;
          padding: 30px 20px;
          text-align: center;
        }

        .footer-links {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 12px;
          flex-wrap: wrap;
          margin-bottom: 12px;
        }

        .footer-links a {
          color: rgba(255, 255, 255, 0.8);
          text-decoration: none;
          font-size: 13px;
          transition: color 0.2s;
        }

        .footer-links a:hover {
          color: white;
        }

        .footer-divider {
          color: rgba(255, 255, 255, 0.4);
          font-size: 13px;
        }

        .footer-copyright {
          color: rgba(255, 255, 255, 0.5);
          font-size: 12px;
          margin: 0;
        }

        /* ===========================
           Responsive Design
           =========================== */
        @media (max-width: 768px) {
          .container {
            padding: 0 16px;
          }

          .hero-content {
            padding: 20px 0;
          }

          .hero-title {
            flex-direction: column;
            gap: 12px;
          }

          .cta-buttons-row {
            flex-direction: column;
            align-items: center;
            width: 100%;
          }

          .cta-button,
          .cta-button-secondary {
            width: 100%;
            max-width: 320px;
            min-width: unset;
          }

          .features-section,
          .sample-section,
          .final-cta-section,
          .trial-section {
            padding: 60px 0;
          }

          .features-grid {
            gap: 24px;
          }

          .feature-card {
            padding: 32px 24px;
          }

          .sample-content {
            padding: 32px 24px;
          }

          .trust-indicators {
            gap: 16px;
          }

          .hero-seo-hook {
            margin: 16px 0;
            padding: 16px;
          }

          .seo-hook-main {
            font-size: 16px;
          }

          .seo-hook-sub {
            font-size: 14px;
          }

          /* Compatibility */
          .compatibility-showcase-section {
            padding: 60px 0;
          }

          .showcase-title {
            font-size: 28px;
          }

          .showcase-subtitle {
            font-size: 16px;
          }

          .compatibility-examples {
            grid-template-columns: 1fr;
            gap: 24px;
            margin-bottom: 40px;
          }

          .example-card {
            padding: 24px;
          }

          .mbti-cards {
            flex-direction: column;
            gap: 12px;
          }

          .compatibility-indicator {
            min-width: auto;
            flex-direction: row;
            gap: 8px;
          }

          .heart-icon {
            font-size: 24px;
            margin-bottom: 0;
          }

          /* Pricing */
          .pricing-cards {
            grid-template-columns: 1fr;
            gap: 20px;
            max-width: 400px;
          }

          .pricing-card-popular {
            transform: none;
          }

          .pricing-card-popular:hover {
            transform: translateY(-4px);
          }

          /* SEO Content */
          .seo-content-section {
            padding: 60px 0;
          }

          .content-grid {
            grid-template-columns: 1fr;
            gap: 24px;
            margin-bottom: 60px;
          }

          .content-block {
            padding: 24px;
          }

          .faq-section {
            padding: 24px;
          }

          .faq-item {
            padding: 20px;
          }

          .final-guarantees {
            gap: 12px;
          }

          .benefits-list li {
            font-size: 14px;
          }

          .seo-benefits {
            padding: 24px;
          }

          /* Internal Links */
          .internal-links-section {
            padding: 60px 0;
          }

          .mbti-grid {
            grid-template-columns: 1fr;
            gap: 24px;
            margin-bottom: 60px;
          }

          .mbti-category {
            padding: 24px;
          }

          .related-grid {
            grid-template-columns: 1fr;
            gap: 16px;
          }

          .related-link {
            padding: 20px;
            flex-direction: column;
            text-align: center;
            gap: 12px;
          }

          /* Likert responsive */
          .likert-dot-lg {
            width: 34px;
            height: 34px;
          }

          .likert-dot-md {
            width: 28px;
            height: 28px;
          }

          .likert-dot-sm {
            width: 22px;
            height: 22px;
          }

          .likert-dot-label {
            font-size: 9px;
          }

          .likert-track {
            margin: -28px 20px 0 20px;
          }

          .sample-header {
            flex-direction: column;
            gap: 10px;
            padding: 24px 20px;
          }

          .sample-title {
            font-size: 22px;
          }
        }

        /* ===========================
           Animation for reduced motion
           =========================== */
        @media (prefers-reduced-motion: reduce) {
          .floating-circle,
          .cta-button,
          .cta-button-secondary,
          .feature-card,
          .final-cta-button,
          .example-card,
          .showcase-cta-button,
          .mbti-category,
          .mbti-link,
          .related-link,
          .pricing-card,
          .v2-badge,
          .sparkle {
            animation: none;
            transition: none;
          }
        }
      `}</style>
    </div>
  );
}
