'use client';

import { useParams, useRouter } from 'next/navigation';
import { useState, useEffect, useRef } from 'react';
import childMbtiTypesJa from '../../../data/CHILD_MBTI_TYPES_JA';
import childMbtiPremiumJa from '../../../data/CHILD_MBTI_PREMIUM_JA';
import { useAuth } from '../../../contexts/AuthContext';
import { useFreeTrial } from '../../../contexts/FreeTrialContext';
import { trackShare, trackPremiumUpsellViewed } from '../../../lib/analytics';
import { mbtiCompatibility } from '../../../data/mbtiCompatibility';

// Use child-friendly MBTI types data
const mbtiTypes = childMbtiTypesJa;


export default function ResultPage() {
  const params = useParams();
  const router = useRouter();
  const { user, supabase } = useAuth();
  const { trialActive, trialTier, isTierUnlocked } = useFreeTrial();
  const [resultData, setResultData] = useState(null);
  const [engineResult, setEngineResult] = useState(null);
  const [showShareDialog, setShowShareDialog] = useState(false);
  const [showCopySuccess, setShowCopySuccess] = useState(false);
  const [referralCode, setReferralCode] = useState(null);
  const [paidTier, setPaidTier] = useState(null);
  const shareButtonRef = useRef(null);
  const [modalPosition, setModalPosition] = useState({ top: '50%', left: '50%' });

  // Fetch referral code for authenticated users
  useEffect(() => {
    if (!user) return;
    fetch('/api/referral/code')
      .then(r => r.json())
      .then(data => { if (data.code) setReferralCode(data.code); })
      .catch(() => {});
  }, [user]);

  // Check Supabase orders for paid tier
  useEffect(() => {
    if (user && supabase && resultData?.mbtiType) {
      supabase
        .from('orders')
        .select('*, products(tier)')
        .eq('user_id', user.id)
        .eq('mbti_type', resultData.mbtiType)
        .eq('status', 'paid')
        .order('created_at', { ascending: false })
        .limit(1)
        .then(({ data }) => {
          if (data?.[0]?.products?.tier) {
            setPaidTier(data[0].products.tier);
          }
        });
    }
  }, [user, supabase, resultData]);

  // Helper to check if content tier is unlocked (via payment or trial)
  const isContentUnlocked = (requiredTier) => {
    const tierOrder = { basic: 1, premium: 2, family: 3 };
    const userLevel = Math.max(
      tierOrder[paidTier] || 0,
      isTierUnlocked(requiredTier) ? tierOrder[trialTier] || 0 : 0
    );
    return userLevel >= (tierOrder[requiredTier] || 0);
  };

  // Server-side compatible data processing
  useEffect(() => {
    // Get MBTI type directly from URL parameter
    const mbtiType = params.type?.toUpperCase();
    
    if (mbtiType) {
      // Check if it's a valid MBTI type
      const validTypes = ['INTJ', 'INTP', 'ENTJ', 'ENTP', 'INFJ', 'INFP', 'ENFJ', 'ENFP', 
                         'ISTJ', 'ISFJ', 'ESTJ', 'ESFJ', 'ISTP', 'ISFP', 'ESTP', 'ESFP'];
      
      if (validTypes.includes(mbtiType)) {
        // Check existing results from localStorage (client-side only)
        let storedResult = null;
        try {
          if (typeof window !== 'undefined') {
            storedResult = localStorage.getItem(`mbti-result-${mbtiType}`);
            if (storedResult) {
              storedResult = JSON.parse(storedResult);
            }
          }
        } catch (error) {
          console.warn('Error reading localStorage:', error);
        }
        
        // Create result data from MBTI type parameter
        setResultData({
          mbtiType: mbtiType,
          timestamp: storedResult?.timestamp || Date.now(),
          isDirectLink: true,
          scores: storedResult?.scores || null,
          answers: storedResult?.answers || null
        });

        // Load enhanced engine v2.0 data if available
        if (storedResult?.engineVersion === '2.0' && storedResult?.dimensions) {
          setEngineResult(storedResult);
        }
      } else {
        // Redirect to home if invalid MBTI type
        router.push('/');
      }
    } else {
      router.push('/');
    }
  }, [params.type, router]);

  // Client-side meta tag update (server-side compatible)
  useEffect(() => {
    if (resultData && typeof window !== 'undefined') {
      const mbtiType = resultData.mbtiType;
      const mbtiInfo = mbtiTypes[mbtiType];
      
      if (mbtiInfo) {
        // Update page title
        document.title = `${mbtiType} ${mbtiInfo.title} - 子供 MBTI 結果`;
        
        // Meta tag update functions
        const updateMetaTag = (property, content) => {
          try {
            let meta = document.querySelector(`meta[property="${property}"]`);
            if (!meta) {
              meta = document.createElement('meta');
              meta.setAttribute('property', property);
              document.head.appendChild(meta);
            }
            meta.setAttribute('content', content);
          } catch (error) {
            console.warn('Meta tag update failed:', error);
          }
        };

        const updateNameMetaTag = (name, content) => {
          try {
            let meta = document.querySelector(`meta[name="${name}"]`);
            if (!meta) {
              meta = document.createElement('meta');
              meta.setAttribute('name', name);
              document.head.appendChild(meta);
            }
            meta.setAttribute('content', content);
          } catch (error) {
            console.warn('Name meta tag update failed:', error);
          }
        };

        // Update meta tags with MBTI-specific content
        updateMetaTag('og:title', `${mbtiType} ${mbtiInfo.title} - 子供 MBTI 結果`);
        updateMetaTag('og:description', `あなたの性格タイプは ${mbtiType} ${mbtiInfo.title} です。${mbtiInfo.subtitle} ${mbtiInfo.description.substring(0, 100)}...`);
        updateMetaTag('og:image', `https://child-mbti-ja.vercel.app/api/og?type=${mbtiType}`);
        updateMetaTag('og:url', window.location.href);
        updateMetaTag('og:type', 'website');
        
        updateNameMetaTag('description', `あなたの性格タイプは ${mbtiType} ${mbtiInfo.title} です。${mbtiInfo.subtitle} ${mbtiInfo.description.substring(0, 100)}...`);
        updateNameMetaTag('twitter:title', `${mbtiType} ${mbtiInfo.title} - 子供 MBTI 結果`);
        updateNameMetaTag('twitter:description', `あなたの性格タイプは ${mbtiType} ${mbtiInfo.title} です。${mbtiInfo.subtitle}`);
        updateNameMetaTag('twitter:image', `https://child-mbti-ja.vercel.app/api/og?type=${mbtiType}`);
        updateNameMetaTag('twitter:card', 'summary_large_image');
      }
    }
  }, [resultData]);

  const copyResultLink = async () => {
    if (typeof window !== 'undefined' && resultData) {
      const shareUrl = referralCode
        ? `${window.location.origin}/referral/${referralCode}`
        : `${window.location.origin}/result/${resultData.mbtiType.toLowerCase()}`;
      try {
        await navigator.clipboard.writeText(shareUrl);
      } catch (e) {
        const ta = document.createElement('textarea');
        ta.value = shareUrl;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      setShowCopySuccess(true);
      setTimeout(() => {
        setShowCopySuccess(false);
        setShowShareDialog(false);
      }, 2000);
    }
  };

  const generateResultCard = async () => {
    if (!resultData) return;
    const mbtiInfo = mbtiTypes[resultData.mbtiType];
    if (!mbtiInfo) return;

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    // Polyfill roundRect for older browsers
    if (!ctx.roundRect) {
      ctx.roundRect = function(x, y, w, h, r) {
        if (typeof r === 'number') r = [r, r, r, r];
        const [tl, tr, br, bl] = Array.isArray(r) ? r : [0, 0, 0, 0];
        this.beginPath();
        this.moveTo(x + tl, y);
        this.lineTo(x + w - tr, y);
        this.quadraticCurveTo(x + w, y, x + w, y + tr);
        this.lineTo(x + w, y + h - br);
        this.quadraticCurveTo(x + w, y + h, x + w - br, y + h);
        this.lineTo(x + bl, y + h);
        this.quadraticCurveTo(x, y + h, x, y + h - bl);
        this.lineTo(x, y + tl);
        this.quadraticCurveTo(x, y, x + tl, y);
        this.closePath();
      };
    }
    const W = 1080, H = 1080;
    canvas.width = W;
    canvas.height = H;

    // Background gradient
    const grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, mbtiInfo.color || '#667eea');
    grad.addColorStop(1, '#764ba2');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Decorative circles
    ctx.globalAlpha = 0.08;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(200, 850, 300, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(880, 200, 250, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;

    // Top label
    ctx.fillStyle = 'rgba(255,255,255,0.2)';
    const labelW = 400, labelH = 50, labelX = (W - labelW) / 2, labelY = 80;
    ctx.beginPath();
    ctx.roundRect(labelX, labelY, labelW, labelH, 25);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '600 22px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('こどもMBTI 性格タイプ結果', W / 2, labelY + 33);

    // Emoji
    ctx.font = '120px sans-serif';
    ctx.fillText(mbtiInfo.emoji, W / 2, 280);

    // MBTI type code
    ctx.font = '900 140px sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(resultData.mbtiType, W / 2, 440);

    // Title
    ctx.font = '700 48px sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    ctx.fillText(mbtiInfo.title, W / 2, 520);

    // Subtitle
    ctx.font = '400 30px sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.fillText(mbtiInfo.subtitle, W / 2, 575);

    // Divider
    ctx.strokeStyle = 'rgba(255,255,255,0.3)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 150, 620);
    ctx.lineTo(W / 2 + 150, 620);
    ctx.stroke();

    // Strengths (top 3)
    ctx.font = '600 26px sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.fillText('✨ 主な強み', W / 2, 670);
    ctx.font = '400 24px sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    const strengths = (mbtiInfo.strengths || []).slice(0, 3);
    strengths.forEach((s, i) => {
      const text = s.length > 25 ? s.substring(0, 25) + '…' : s;
      ctx.fillText(text, W / 2, 715 + i * 42);
    });

    // Bottom branding
    ctx.fillStyle = 'rgba(255,255,255,0.15)';
    ctx.beginPath();
    ctx.roundRect(0, H - 130, W, 130, 0);
    ctx.fill();

    ctx.font = '600 28px sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.fillText('無料で診断 → jp.childmbti.com', W / 2, H - 70);

    ctx.font = '400 20px sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.fillText('6〜16歳のお子様の性格タイプを発見しましょう', W / 2, H - 35);

    // Download
    const link = document.createElement('a');
    link.download = `こどもMBTI_${resultData.mbtiType}_結果.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const shareToFacebook = () => {
    const shareUrl = referralCode
      ? `${window.location.origin}/referral/${referralCode}`
      : `${window.location.origin}/result/${resultData.mbtiType.toLowerCase()}`;
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`, '_blank');
  };

  const handleShareClick = () => {
    if (shareButtonRef.current && typeof window !== 'undefined') {
      const rect = shareButtonRef.current.getBoundingClientRect();

      // モバイルでもボタン中心に表示、画面境界を考慮
      let top = rect.top + rect.height / 2;
      let left = rect.left + rect.width / 2;

      // モバイル画面で境界を超えないように調整
      const isMobile = window.innerWidth <= 768;
      if (isMobile) {
        const modalWidth = Math.min(400, window.innerWidth - 40);
        const modalHeight = 200; // モーダルの概算高さ

        // 左右境界チェック
        if (left - modalWidth / 2 < 20) {
          left = modalWidth / 2 + 20;
        } else if (left + modalWidth / 2 > window.innerWidth - 20) {
          left = window.innerWidth - modalWidth / 2 - 20;
        }

        // 上下境界チェック
        if (top - modalHeight / 2 < 20) {
          top = modalHeight / 2 + 20;
        } else if (top + modalHeight / 2 > window.innerHeight - 20) {
          top = window.innerHeight - modalHeight / 2 - 20;
        }
      }

      setModalPosition({ top, left });
    }
    setShowShareDialog(true);
  };

  if (!resultData) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>結果を読み込んでいます...</p>
        
        <style jsx>{`
          .loading-container {
            min-height: 100vh;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
          }
          
          .loading-spinner {
            width: 40px;
            height: 40px;
            border: 4px solid rgba(255, 255, 255, 0.3);
            border-top: 4px solid white;
            border-radius: 50%;
            animation: spin 1s linear infinite;
            margin-bottom: 20px;
          }
          
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  // Get MBTI type from URL parameter for server-side compatibility  
  const mbtiTypeFromUrl = params.type?.toUpperCase();
  const typeInfo = mbtiTypes[mbtiTypeFromUrl] || mbtiTypes[resultData?.mbtiType] || mbtiTypes['INTJ'];

  return (
    <>
      <div className="result-container">
      {/* Hero Section */}
      <div className="hero-section">
        <div className="hero-content">
          <div className="type-badge">
            <span className="type-emoji">{typeInfo.emoji}</span>
            <div className="type-info">
              <h1 className="type-title">{typeInfo.type}</h1>
              <p className="type-subtitle">{typeInfo.title}</p>
            </div>
          </div>
          
          <h2 className="hero-title">{typeInfo.subtitle}</h2>
          <p className="hero-description">{typeInfo.description}</p>
          
          <div className="action-buttons">
            <button 
              ref={shareButtonRef}
              className="share-button"
              onClick={handleShareClick}
            >
              <span>📤</span> 結果をシェアする
            </button>
            <button 
              className="home-button"
              onClick={() => router.push('/')}
            >
              <span>🏠</span> もう一度テストを受ける
            </button>
          </div>
        </div>
      </div>

      {/* ── Dimension Analysis (Engine v2.0) ── */}
      {engineResult?.dimensions && (
        <div className="dimension-section">
          <div className="section-header">
            <h2 className="section-title">📊 次元別精密分析</h2>
            <p className="section-subtitle">
              加重分析結果（信頼度：{engineResult.reliability?.consistencyScore ?? '--'}%）
            </p>
          </div>

          <div className="dimension-cards">
            {[
              { dim: 'EI', labelA: 'E 外向', labelB: 'I 内向', colorA: '#3B82F6', colorB: '#8B5CF6' },
              { dim: 'SN', labelA: 'S 感覚', labelB: 'N 直観', colorA: '#10B981', colorB: '#F59E0B' },
              { dim: 'TF', labelA: 'T 思考', labelB: 'F 感情', colorA: '#6366F1', colorB: '#EC4899' },
              { dim: 'JP', labelA: 'J 判断', labelB: 'P 知覚', colorA: '#14B8A6', colorB: '#F97316' },
            ].map(({ dim, labelA, labelB, colorA, colorB }) => {
              const d = engineResult.dimensions[dim];
              if (!d) return null;
              const isFirst = d.letter === dim[0];
              const pctA = isFirst ? d.percentage : 100 - d.percentage;
              const pctB = isFirst ? 100 - d.percentage : d.percentage;
              const confLabel = {
                clear: '明確', moderate: '普通', weak: '弱い', borderline: '境界線'
              }[d.confidence?.label] || d.confidence?.label;
              const confColor = {
                clear: '#10B981', moderate: '#F59E0B', weak: '#EF4444', borderline: '#9CA3AF'
              }[d.confidence?.label] || '#9CA3AF';

              return (
                <div key={dim} className="dim-card">
                  <div className="dim-header">
                    <span className="dim-winner" style={{ color: isFirst ? colorA : colorB }}>
                      {d.letter} ({d.percentage}%)
                    </span>
                    <span className="dim-confidence" style={{ background: confColor }}>
                      {confLabel}
                    </span>
                  </div>
                  <div className="dim-bar-container">
                    <span className="dim-label-a">{labelA}</span>
                    <div className="dim-bar">
                      <div
                        className="dim-bar-fill-a"
                        style={{ width: `${pctA}%`, background: colorA }}
                      ></div>
                      <div
                        className="dim-bar-fill-b"
                        style={{ width: `${pctB}%`, background: colorB }}
                      ></div>
                    </div>
                    <span className="dim-label-b">{labelB}</span>
                  </div>
                  <div className="dim-pcts">
                    <span>{pctA}%</span>
                    <span>{pctB}%</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Similar Types */}
          {engineResult.topTypes?.length > 1 && (
            <div className="similar-types-card">
              <h3 className="similar-title">可能性のあるタイプ分布</h3>
              <div className="similar-list">
                {engineResult.topTypes.slice(0, 4).map((t, i) => (
                  <div key={t.type} className={`similar-item ${i === 0 ? 'primary' : ''}`}>
                    <span className="similar-type">{t.type}</span>
                    <div className="similar-bar-bg">
                      <div
                        className="similar-bar-fill"
                        style={{ width: `${t.probability}%` }}
                      ></div>
                    </div>
                    <span className="similar-pct">{t.probability}%</span>
                  </div>
                ))}
              </div>
              {engineResult.topTypes[0]?.probability < 40 && (
                <p className="similar-note">
                  複数のタイプの確率が近いです。境界線の傾向がある可能性があります。
                </p>
              )}
            </div>
          )}

          {/* Reliability warnings */}
          {engineResult.reliability?.warnings?.length > 0 && (
            <div className="reliability-warnings">
              {engineResult.reliability.warnings.map((w, i) => (
                <div key={i} className={`warning-item warning-${w.severity}`}>
                  {w.severity === 'critical' ? '⚠️' : w.severity === 'high' ? '⚡' : 'ℹ️'} {w.message}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Premium Upsell - show only for free users or non-authenticated */}
      {(!user || !engineResult) && (
        <div className="premium-upsell-card">
          <h3>より詳しい分析結果を見る</h3>
          <p>プレミアムレポートでは、お子さまの学習スタイル、コミュニケーション方法、親子関係のアドバイスを詳しくご覧いただけます。</p>
          <button onClick={() => router.push(`/pricing?type=${mbtiTypeFromUrl}`)}>
            プレミアムレポートを見る →
          </button>
        </div>
      )}

      {/* Detailed Analysis Section */}
      <div className="analysis-section">
        <div className="analysis-grid">
          {/* Strengths Card */}
          <div className="analysis-card strengths-card">
            <div className="card-header">
              <h3>💪 主な強み</h3>
            </div>
            <div className="card-content">
              {typeInfo.strengths?.map((strength, index) => (
                <div key={index} className="strength-item">
                  <span className="bullet">✨</span>
                  <span>{strength}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Challenges Card */}
          <div className="analysis-card challenges-card">
            <div className="card-header">
              <h3>🎯 成長ポイント</h3>
            </div>
            <div className="card-content">
              {typeInfo.challenges?.map((challenge, index) => (
                <div key={index} className="challenge-item">
                  <span className="bullet">🔍</span>
                  <span>{challenge}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Recommended Activities Card */}
          <div className="analysis-card careers-card">
            <div className="card-header">
              <h3>🎨 推奨する活動</h3>
            </div>
            <div className="card-content">
              {typeInfo.activities?.map((activity, index) => (
                <div key={index} className="career-item">
                  <span className="bullet">🎯</span>
                  <span>{activity}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Relationships Card */}
          <div className="analysis-card relationships-card">
            <div className="card-header">
              <h3>❤️ 人間関係</h3>
            </div>
            <div className="card-content">
              <p className="relationship-text">{typeInfo.relationships}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Compatibility Information Section */}
      <div className="compatibility-section">
        <div className="section-header">
          <h2 className="section-title">💕 あなたと相性の良い MBTI タイプ</h2>
          <p className="section-subtitle">友達や家族との関係は大切ですね。どの性格タイプと相性が良いでしょうか？</p>
        </div>
        
        <div className="compatibility-grid">
          {/* Best Match */}
          <div className="compatibility-card best-match">
            <div className="card-header">
              <h3>💖 完璧な相性</h3>
              <p>深くて意味のある関係を築くことができるタイプ</p>
            </div>
            <div className="card-content">
              {typeInfo?.type && mbtiCompatibility[typeInfo.type]?.bestMatch?.map((type, index) => (
                <div key={index} className="compatibility-item">
                  <span className="type-badge-small">{type}</span>
                  <span className="type-name">{mbtiTypes[type]?.title || type}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Good Match */}
          <div className="compatibility-card good-match">
            <div className="card-header">
              <h3>😊 良い相性</h3>
              <p>快適で安定した関係を維持できるタイプ</p>
            </div>
            <div className="card-content">
              {typeInfo?.type && mbtiCompatibility[typeInfo.type]?.goodMatch?.map((type, index) => (
                <div key={index} className="compatibility-item">
                  <span className="type-badge-small">{type}</span>
                  <span className="type-name">{mbtiTypes[type]?.title || type}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Worst Match */}
          <div className="compatibility-card challenging-match">
            <div className="card-header">
              <h3>💔 難しい相性</h3>
              <p>調和を保つために大きな努力と理解が必要なタイプ</p>
            </div>
            <div className="card-content">
              {typeInfo?.type && mbtiCompatibility[typeInfo.type]?.challengingMatch?.map((type, index) => (
                <div key={index} className="compatibility-item">
                  <span className="type-badge-small">{type}</span>
                  <span className="type-name">{mbtiTypes[type]?.title || type}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 子供向けアドバイス セクション */}
      <div className="child-advice-section">
        <div className="section-header">
          <h2 className="section-title">🎯 あなたに合わせた成長ガイド</h2>
          <p className="section-subtitle">性格タイプに基づいた個別の成長・学習アドバイス</p>
        </div>
        
        <div className="advice-grid">
          {/* Growth Advice Card */}
          <div className="advice-card lifestyle-card">
            <div className="card-header">
              <h3>🌟 成長アドバイス</h3>
            </div>
            <div className="card-content">
              {typeInfo.growthTips?.map((tip, index) => (
                <div key={index} className="advice-item">
                  <span className="bullet">💡</span>
                  <span>{tip}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Learning Tips Card */}
          <div className="advice-card health-card">
            <div className="card-header">
              <h3>📚 学習アドバイス</h3>
            </div>
            <div className="card-content">
              {typeInfo.learningTips?.map((tip, index) => (
                <div key={index} className="advice-item">
                  <span className="bullet">🎓</span>
                  <span>{tip}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Share Modal */}
      {showShareDialog && (
        <div className="modal-overlay" onClick={() => setShowShareDialog(false)}>
          <div 
            className="modal-content" 
            onClick={(e) => e.stopPropagation()}
            style={{
              top: `${modalPosition.top}px`,
              left: `${modalPosition.left}px`
            }}
          >
            <div className="modal-header">
              <h3>結果をシェア ✨</h3>
              <button 
                className="close-button"
                onClick={() => setShowShareDialog(false)}
              >
                ×
              </button>
            </div>
            
            <div className="modal-body">
              {showCopySuccess ? (
                <div className="success-message">
                  <span className="success-icon">✅</span>
                  <p>リンクがクリップボードにコピーされました！</p>
                </div>
              ) : (
                <>
                  <div className="share-buttons-grid">
                    <button className="share-btn share-twitter" onClick={() => {
                      trackShare('twitter', resultData.mbtiType);
                      const shareUrl = referralCode
                        ? `${window.location.origin}/referral/${referralCode}`
                        : `${window.location.origin}/result/${resultData.mbtiType.toLowerCase()}`;
                      const mbtiInfo = mbtiTypes[resultData.mbtiType];
                      const text = `うちの子のMBTI結果は ${resultData.mbtiType}（${mbtiInfo?.title}）${mbtiInfo?.emoji}\n当たりすぎてびっくり！あなたのお子さんは何タイプ？`;
                      window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(shareUrl)}`, '_blank');
                    }}>
                      <span>𝕏</span> Twitterで共有
                    </button>
                    <button className="share-btn share-line" onClick={() => {
                      trackShare('line', resultData.mbtiType);
                      const shareUrl = referralCode
                        ? `${window.location.origin}/referral/${referralCode}`
                        : `${window.location.origin}/result/${resultData.mbtiType.toLowerCase()}`;
                      const mbtiInfo = mbtiTypes[resultData.mbtiType];
                      const text = `こどもMBTI結果: ${resultData.mbtiType}（${mbtiInfo?.title}）${mbtiInfo?.emoji} あなたも試してみて！`;
                      window.open(`https://social-plugins.line.me/lineit/share?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(text)}`, '_blank');
                    }}>
                      <span>💬</span> LINEで共有
                    </button>
                    <button className="share-btn share-facebook" onClick={() => {
                      trackShare('facebook', resultData.mbtiType);
                      shareToFacebook();
                    }}>
                      <span>📘</span> Facebookで共有
                    </button>
                    <button className="share-btn share-copy" onClick={() => {
                      trackShare('copy_link', resultData.mbtiType);
                      copyResultLink();
                    }}>
                      <span>📋</span> リンクをコピー
                    </button>
                  </div>
                  <div className="share-divider">
                    <span>または</span>
                  </div>
                  <button className="share-btn share-download" onClick={generateResultCard}>
                    <span>🖼️</span> 結果カードを保存（Instagram・SNS用）
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Premium Content Preview (Blurred) */}
      {(() => {
        const premiumData = childMbtiPremiumJa[resultData?.mbtiType];
        if (!premiumData) return null;
        return (
          <div className="premium-preview-section">
            <div className="section-header">
              <h2 className="section-title">🔒 有料レポート プレビュー</h2>
              <p className="section-subtitle">
                {resultData?.mbtiType}タイプのお子さまに特化した詳細分析レポート
              </p>
            </div>

            {/* Trial Badge */}
            {trialActive && (
              <div className="trial-badge">🎁 無料体験中 - {trialTier}プラン</div>
            )}

            {/* Basic Tier Preview - Personality Summary */}
            <div className="preview-tier-label">
              <span className="tier-badge tier-basic">ベーシック ¥500 <span style={{textDecoration:'line-through',opacity:0.6,fontSize:'12px'}}>¥980</span></span>
            </div>
            <div className="preview-card-wrapper">
              <div className="preview-card">
                <div className="preview-card-header">
                  <h3>🌟 性格タイプ詳細分析</h3>
                </div>
                <div className="preview-card-body">
                  <p className="preview-visible-text">
                    {premiumData.personalitySummary?.substring(0, 120)}...
                  </p>
                  <div className={`preview-blurred-overlay ${isContentUnlocked('basic') ? 'unlocked' : ''}`}>
                    <p className="blurred-text">
                      {premiumData.personalitySummary?.substring(120, 400)}
                    </p>
                  </div>
                </div>
              </div>

              <div className="preview-card">
                <div className="preview-card-header">
                  <h3>📚 学習スタイル分析</h3>
                </div>
                <div className="preview-card-body">
                  <p className="preview-visible-text">
                    {premiumData.learningStyleDetail?.overview?.substring(0, 80)}...
                  </p>
                  <div className={`preview-blurred-overlay ${isContentUnlocked('basic') ? 'unlocked' : ''}`}>
                    <div className="blurred-text">
                      {premiumData.learningStyleDetail?.bestMethods?.slice(0, 2).map((m, i) => (
                        <p key={i}>✓ {m}</p>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="preview-card">
                <div className="preview-card-header">
                  <h3>💬 コミュニケーションのコツ</h3>
                </div>
                <div className="preview-card-body">
                  <p className="preview-visible-text">
                    {premiumData.communicationTips?.[0]?.title} - {premiumData.communicationTips?.[0]?.description?.substring(0, 60)}...
                  </p>
                  <div className={`preview-blurred-overlay ${isContentUnlocked('basic') ? 'unlocked' : ''}`}>
                    <div className="blurred-text">
                      {premiumData.communicationTips?.slice(1, 3).map((tip, i) => (
                        <p key={i}>{tip.title}: {tip.description?.substring(0, 80)}</p>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Premium Tier Preview */}
            <div className="preview-tier-label">
              <span className="tier-badge tier-premium">プレミアム ¥1,000 <span style={{textDecoration:'line-through',opacity:0.6,fontSize:'12px'}}>¥1,480</span></span>
              <span className="tier-includes">ベーシック内容 + 以下の内容</span>
            </div>
            <div className="preview-card-wrapper">
              <div className="preview-card">
                <div className="preview-card-header">
                  <h3>👨‍👩‍👧 保護者ガイド</h3>
                </div>
                <div className="preview-card-body">
                  <div className="preview-tags">
                    <span className="preview-tag">効果的な褒め方</span>
                    <span className="preview-tag">上手な叱り方</span>
                    <span className="preview-tag">やる気UP法</span>
                  </div>
                  <div className={`preview-blurred-overlay ${isContentUnlocked('premium') ? 'unlocked' : ''}`}>
                    <div className="blurred-text">
                      {premiumData.parentGuide?.praisingTips?.[0] && (
                        <p>場面: {premiumData.parentGuide.praisingTips[0].situation} → {premiumData.parentGuide.praisingTips[0].approach}</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="preview-card">
                <div className="preview-card-header">
                  <h3>🤝 友達相性分析</h3>
                </div>
                <div className="preview-card-body">
                  <div className="preview-tags">
                    <span className="preview-tag">最高の相性</span>
                    <span className="preview-tag">良い相性</span>
                    <span className="preview-tag">成長できる相性</span>
                  </div>
                  <div className={`preview-blurred-overlay ${isContentUnlocked('premium') ? 'unlocked' : ''}`}>
                    <div className="blurred-text">
                      {premiumData.friendCompatibility?.bestFriends?.[0] && (
                        <p>❤️ {premiumData.friendCompatibility.bestFriends[0].type}タイプ - {premiumData.friendCompatibility.bestFriends[0].reason?.substring(0, 80)}</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="preview-card">
                <div className="preview-card-header">
                  <h3>📊 性格レーダーチャート</h3>
                </div>
                <div className="preview-card-body">
                  {premiumData.radarChart && (
                    <div className="radar-preview">
                      {Object.entries(premiumData.radarChart).map(([key, value]) => {
                        const labelMap = {
                          creativity: '創造性', logic: '論理性', social: '社交性',
                          emotional: '感受性', leadership: 'リーダーシップ',
                          independence: '独立性', adaptability: '適応力', persistence: '持続力',
                        };
                        return (
                          <div key={key} className="radar-bar-row">
                            <span className="radar-label">{labelMap[key]}</span>
                            <div className="radar-bar-bg">
                              <div className="radar-bar-fill" style={{ width: `${value * 10}%` }} />
                            </div>
                            <span className="radar-value">?</span>
                          </div>
                        );
                      })}
                      <div className={`preview-blurred-overlay radar-blur ${isContentUnlocked('premium') ? 'unlocked' : ''}`}>
                        <div className="blurred-text">{isContentUnlocked('premium') ? '' : '数値は有料レポートで確認できます'}</div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Family Tier Preview */}
            <div className="preview-tier-label">
              <span className="tier-badge tier-family">ファミリー ¥1,500 <span style={{textDecoration:'line-through',opacity:0.6,fontSize:'12px'}}>¥2,980</span></span>
              <span className="tier-includes">プレミアム内容 + 以下の内容</span>
            </div>
            <div className="preview-card-wrapper">
              <div className="preview-card">
                <div className="preview-card-header">
                  <h3>👨‍👩‍👧‍👦 親子相性分析</h3>
                </div>
                <div className="preview-card-body">
                  <div className="preview-tags">
                    <span className="preview-tag">外向的な親×この子</span>
                    <span className="preview-tag">内向的な親×この子</span>
                    <span className="preview-tag">思考型/感情型</span>
                  </div>
                  <div className={`preview-blurred-overlay ${isContentUnlocked('family') ? 'unlocked' : ''}`}>
                    <div className="blurred-text">
                      保護者の性格タイプ別に、お子さまとの最適な関わり方を詳しく解説...
                    </div>
                  </div>
                </div>
              </div>

              <div className="preview-card">
                <div className="preview-card-header">
                  <h3>👧👦 きょうだい相性・家族戦略</h3>
                </div>
                <div className="preview-card-body">
                  <div className="preview-tags">
                    <span className="preview-tag">年上として</span>
                    <span className="preview-tag">年下として</span>
                    <span className="preview-tag">家族活動</span>
                    <span className="preview-tag">毎日のルーティン</span>
                  </div>
                  <div className={`preview-blurred-overlay ${isContentUnlocked('family') ? 'unlocked' : ''}`}>
                    <div className="blurred-text">
                      きょうだい関係の最適な育み方と家族全体のコミュニケーション戦略...
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Purchase CTA */}
            <div className="preview-cta">
              <div className="preview-cta-inner">
                {trialActive ? (
                  <>
                    <div className="preview-cta-icon">🎉</div>
                    <h3 className="preview-cta-title">
                      無料体験をお楽しみください！
                    </h3>
                    <p className="preview-cta-desc">
                      {trialTier}プランの内容が解放されています。お子さまの成長に役立つ詳細分析をご覧ください。
                    </p>
                  </>
                ) : (
                  <>
                    <div className="preview-cta-icon">🔓</div>
                    <h3 className="preview-cta-title">
                      {resultData?.mbtiType}タイプの完全レポートを手に入れよう
                    </h3>
                    <p className="preview-cta-desc">
                      PDF形式でダウンロード可能。お子さまの成長に役立つ実践的なアドバイスが満載です。
                    </p>
                    <div className="preview-cta-prices">
                      <div className="price-option">
                        <span className="price-tier-name">ベーシック</span>
                        <span className="price-amount-old">¥980</span>
                        <span className="price-amount">¥500</span>
                      </div>
                      <div className="price-option price-popular">
                        <span className="price-popular-badge">人気</span>
                        <span className="price-tier-name">プレミアム</span>
                        <span className="price-amount-old">¥1,480</span>
                        <span className="price-amount">¥1,000</span>
                      </div>
                      <div className="price-option">
                        <span className="price-tier-name">ファミリー</span>
                        <span className="price-amount-old">¥2,980</span>
                        <span className="price-amount">¥1,500</span>
                      </div>
                    </div>
                    {!user ? (
                      <button
                        className="preview-cta-button"
                        onClick={() => {
                          router.push(`/login?redirect=/pricing?type=${resultData?.mbtiType}`);
                        }}
                      >
                        ログインして無料体験 →
                      </button>
                    ) : (
                      <button
                        className="preview-cta-button"
                        onClick={() => {
                          trackPremiumUpsellViewed(resultData?.mbtiType);
                          router.push(`/pricing?type=${resultData?.mbtiType}`);
                        }}
                      >
                        無料体験で今すぐ読む →
                      </button>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        );
      })()}

      {/* Footer */}
      <footer className="result-footer">
        <div className="footer-content">
          <p className="footer-text">
            広告のお問い合わせ: <a href="mailto:admin@childmbti.com" className="footer-email">admin@childmbti.com</a>
          </p>
        </div>
      </footer>

      <style jsx>{`
        .result-container {
          min-height: 100vh;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          position: relative;
          overflow-x: hidden;
        }

        .result-container::before {
          content: '';
          position: absolute;
          inset: 0;
          background: 
            radial-gradient(circle at 20% 80%, rgba(120, 119, 198, 0.3) 0%, transparent 50%),
            radial-gradient(circle at 80% 20%, rgba(255, 120, 198, 0.3) 0%, transparent 50%),
            radial-gradient(circle at 40% 40%, rgba(120, 219, 226, 0.2) 0%, transparent 50%);
          pointer-events: none;
        }

        /* ── Dimension Analysis Section ── */
        .dimension-section {
          position: relative; z-index: 10;
          padding: 0 20px 40px;
          max-width: 720px;
          margin: 0 auto;
        }
        .dimension-cards {
          display: flex; flex-direction: column; gap: 16px;
          margin-bottom: 24px;
        }
        .dim-card {
          background: rgba(255,255,255,0.95);
          backdrop-filter: blur(16px);
          border-radius: 18px;
          padding: 20px 24px;
          box-shadow: 0 8px 24px rgba(0,0,0,0.08);
        }
        .dim-header {
          display: flex; justify-content: space-between; align-items: center;
          margin-bottom: 12px;
        }
        .dim-winner {
          font-size: 18px; font-weight: 800;
        }
        .dim-confidence {
          font-size: 11px; font-weight: 700; color: white;
          padding: 3px 10px; border-radius: 10px;
        }
        .dim-bar-container {
          display: flex; align-items: center; gap: 10px;
        }
        .dim-label-a, .dim-label-b {
          font-size: 12px; font-weight: 700; color: #6B7280;
          min-width: 52px;
        }
        .dim-label-b { text-align: right; }
        .dim-bar {
          flex: 1; display: flex; height: 14px;
          border-radius: 7px; overflow: hidden;
          background: #F3F4F6;
        }
        .dim-bar-fill-a, .dim-bar-fill-b {
          height: 100%; transition: width 0.8s ease;
        }
        .dim-pcts {
          display: flex; justify-content: space-between;
          margin-top: 6px; font-size: 12px; font-weight: 600; color: #9CA3AF;
          padding: 0 62px;
        }

        /* Similar Types */
        .similar-types-card {
          background: rgba(255,255,255,0.95);
          border-radius: 18px;
          padding: 24px;
          box-shadow: 0 8px 24px rgba(0,0,0,0.08);
          margin-bottom: 16px;
        }
        .similar-title {
          font-size: 16px; font-weight: 800; color: #1F2937;
          margin-bottom: 16px;
        }
        .similar-list {
          display: flex; flex-direction: column; gap: 10px;
        }
        .similar-item {
          display: flex; align-items: center; gap: 12px;
        }
        .similar-item.primary .similar-type {
          background: linear-gradient(135deg, #4F46E5, #7C3AED);
          color: white;
        }
        .similar-type {
          font-size: 13px; font-weight: 800;
          background: #F3F4F6; color: #374151;
          padding: 4px 10px; border-radius: 8px;
          min-width: 52px; text-align: center;
        }
        .similar-bar-bg {
          flex: 1; height: 8px; background: #F3F4F6;
          border-radius: 4px; overflow: hidden;
        }
        .similar-bar-fill {
          height: 100%; border-radius: 4px;
          background: linear-gradient(90deg, #4F46E5, #7C3AED);
          transition: width 1s ease;
        }
        .similar-pct {
          font-size: 14px; font-weight: 700; color: #4F46E5;
          min-width: 36px; text-align: right;
        }
        .similar-note {
          margin-top: 12px; font-size: 13px; color: #9CA3AF;
          text-align: center; font-style: italic;
        }

        /* Reliability */
        .reliability-warnings {
          display: flex; flex-direction: column; gap: 8px;
        }
        .warning-item {
          padding: 10px 16px; border-radius: 12px;
          font-size: 13px; font-weight: 600;
        }
        .warning-critical {
          background: rgba(239,68,68,0.1); color: #DC2626;
        }
        .warning-high {
          background: rgba(245,158,11,0.1); color: #D97706;
        }
        .warning-moderate, .warning-low {
          background: rgba(107,114,128,0.1); color: #6B7280;
        }

        /* Premium Upsell Card */
        .premium-upsell-card {
          background: linear-gradient(135deg, rgba(79,70,229,0.95), rgba(124,58,237,0.95));
          border-radius: 18px; padding: 28px; text-align: center;
          margin: 0 20px 24px; max-width: 680px; margin-left: auto; margin-right: auto;
          position: relative; z-index: 10;
        }
        .premium-upsell-card h3 {
          color: white; font-size: 20px; font-weight: 800; margin-bottom: 8px;
        }
        .premium-upsell-card p {
          color: rgba(255,255,255,0.85); font-size: 14px; line-height: 1.5; margin-bottom: 16px;
        }
        .premium-upsell-card button {
          background: white; color: #4F46E5; border: none; border-radius: 12px;
          padding: 12px 28px; font-size: 15px; font-weight: 700; cursor: pointer;
          transition: transform 0.2s; box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        }
        .premium-upsell-card button:hover { transform: translateY(-2px); }

        .hero-section {
          position: relative;
          z-index: 10;
          padding: 60px 20px 80px;
          text-align: center;
        }

        .hero-content {
          max-width: 800px;
          margin: 0 auto;
        }

        .type-badge {
          display: inline-flex;
          align-items: center;
          gap: 20px;
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.3);
          border-radius: 30px;
          padding: 24px 40px;
          margin-bottom: 40px;
          box-shadow: 
            0 32px 64px rgba(0, 0, 0, 0.1),
            inset 0 1px 0 rgba(255, 255, 255, 0.4);
        }

        .type-emoji {
          font-size: 48px;
          filter: drop-shadow(0 4px 8px rgba(0, 0, 0, 0.2));
        }

        .type-info {
          text-align: left;
        }

        .type-title {
          font-size: 48px;
          font-weight: 900;
          background: linear-gradient(135deg, #667eea, #764ba2);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          margin: 0;
          letter-spacing: -1px;
        }

        .type-subtitle {
          font-size: 18px;
          color: #6B7280;
          margin: 8px 0 0 0;
          font-weight: 600;
        }

        .hero-title {
          font-size: 36px;
          font-weight: 800;
          color: white;
          margin-bottom: 24px;
          text-shadow: 0 4px 16px rgba(0, 0, 0, 0.3);
        }

        .hero-description {
          font-size: 20px;
          color: rgba(255, 255, 255, 0.9);
          line-height: 1.6;
          margin-bottom: 48px;
          text-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
        }

        .action-buttons {
          display: flex;
          gap: 20px;
          justify-content: center;
          flex-wrap: wrap;
        }

        .share-button, .home-button {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 16px 32px;
          border: none;
          border-radius: 20px;
          font-size: 18px;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          text-decoration: none;
          position: relative;
          overflow: hidden;
        }

        .share-button {
          background: linear-gradient(135deg, #667eea, #764ba2);
          color: white;
          box-shadow: 0 8px 25px rgba(102, 126, 234, 0.4);
        }

        .home-button {
          background: rgba(255, 255, 255, 0.9);
          color: #374151;
          box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
        }

        .share-button:hover, .home-button:hover {
          transform: translateY(-4px);
          box-shadow: 0 16px 40px rgba(102, 126, 234, 0.5);
        }

        .analysis-section {
          position: relative;
          z-index: 10;
          padding: 0 20px 80px;
        }

        .analysis-grid {
          max-width: 1200px;
          margin: 0 auto;
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 32px;
        }

        .analysis-card {
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.3);
          border-radius: 24px;
          padding: 32px;
          box-shadow: 
            0 32px 64px rgba(0, 0, 0, 0.1),
            inset 0 1px 0 rgba(255, 255, 255, 0.4);
          transition: transform 0.3s ease;
        }

        .analysis-card:hover {
          transform: translateY(-8px);
        }

        .card-header {
          margin-bottom: 24px;
        }

        .card-header h3 {
          font-size: 24px;
          font-weight: 800;
          background: linear-gradient(135deg, #667eea, #764ba2);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          margin: 0;
        }

        .card-content {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .strength-item, .challenge-item, .career-item {
          display: flex;
          align-items: flex-start;
          gap: 12px;
          margin-bottom: 16px;
          font-size: 16px;
          line-height: 1.6;
          color: #374151;
        }

        .bullet {
          font-size: 18px;
          flex-shrink: 0;
          margin-top: 2px;
        }

        .relationship-text {
          font-size: 16px;
          line-height: 1.6;
          color: #374151;
          margin: 0;
        }

        .modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.6);
          backdrop-filter: blur(8px);
          z-index: 1000;
        }

        .modal-content {
          position: absolute;
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.3);
          border-radius: 24px;
          padding: 32px;
          min-width: 400px;
          box-shadow: 0 32px 64px rgba(0, 0, 0, 0.2);
          transform: translate(-50%, -50%);
          max-width: 90vw;
          max-height: 90vh;
        }

        .modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 24px;
        }

        .modal-header h3 {
          font-size: 24px;
          font-weight: 800;
          color: #374151;
          margin: 0;
        }

        .close-button {
          background: none;
          border: none;
          font-size: 24px;
          color: #6B7280;
          cursor: pointer;
          padding: 4px;
          width: 32px;
          height: 32px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
          transition: background 0.2s ease;
        }

        .close-button:hover {
          background: rgba(107, 114, 128, 0.1);
        }

        .share-buttons-grid {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .share-btn {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          padding: 14px;
          color: white;
          border: none;
          border-radius: 14px;
          font-size: 16px;
          font-weight: 700;
          cursor: pointer;
          transition: transform 0.2s ease, opacity 0.2s ease;
        }

        .share-btn:hover {
          transform: translateY(-2px);
          opacity: 0.9;
        }

        .share-twitter {
          background: linear-gradient(135deg, #1a1a2e, #16213e);
        }

        .share-line {
          background: linear-gradient(135deg, #00b900, #00a000);
        }

        .share-facebook {
          background: linear-gradient(135deg, #1877f2, #0d65d9);
        }

        .share-copy {
          background: linear-gradient(135deg, #667eea, #764ba2);
        }

        .share-download {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          padding: 16px;
          background: linear-gradient(135deg, #f59e0b, #d97706);
          color: white;
          border: none;
          border-radius: 14px;
          font-size: 16px;
          font-weight: 700;
          cursor: pointer;
          transition: transform 0.2s ease, opacity 0.2s ease;
        }

        .share-download:hover {
          transform: translateY(-2px);
          opacity: 0.9;
        }

        .share-divider {
          display: flex;
          align-items: center;
          gap: 12px;
          margin: 12px 0;
          color: #9ca3af;
          font-size: 13px;
        }

        .share-divider::before,
        .share-divider::after {
          content: '';
          flex: 1;
          height: 1px;
          background: #e5e7eb;
        }

        .copy-button {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          padding: 16px;
          background: linear-gradient(135deg, #667eea, #764ba2);
          color: white;
          border: none;
          border-radius: 16px;
          font-size: 18px;
          font-weight: 700;
          cursor: pointer;
          transition: transform 0.2s ease;
        }

        .copy-button:hover {
          transform: translateY(-2px);
        }

        .success-message {
          text-align: center;
          padding: 20px;
        }

        .success-icon {
          font-size: 48px;
          display: block;
          margin-bottom: 16px;
        }

        .success-message p {
          font-size: 18px;
          color: #10B981;
          font-weight: 600;
          margin: 0;
        }

        /* 相性と子供向けアドバイス セクション */
        .compatibility-section, .child-advice-section {
          background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
          padding: 60px 24px;
          margin: 40px 0;
        }

        .section-title {
          font-size: 32px;
          font-weight: 800;
          color: #1e293b;
          text-align: center;
          margin-bottom: 8px;
          background: linear-gradient(135deg, #667eea, #764ba2);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .section-subtitle {
          font-size: 18px;
          color: #64748b;
          text-align: center;
          margin-bottom: 40px;
          font-weight: 500;
        }

        .compatibility-grid, .advice-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 32px;
          max-width: 1200px;
          margin: 0 auto;
        }

        .compatibility-card, .advice-card {
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(20px);
          border-radius: 20px;
          padding: 32px;
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1), 0 1px 3px rgba(0, 0, 0, 0.1);
          border: 1px solid rgba(255, 255, 255, 0.2);
          transition: all 0.3s ease;
        }

        .compatibility-card:hover, .advice-card:hover {
          transform: translateY(-8px);
          box-shadow: 0 32px 64px rgba(0, 0, 0, 0.15), 0 2px 6px rgba(0, 0, 0, 0.1);
        }

        .best-match {
          border-left: 4px solid #10b981;
        }

        .good-match {
          border-left: 4px solid #3b82f6;
        }

        .challenging-match {
          border-left: 4px solid #f59e0b;
        }

        .compatibility-item, .advice-item {
          display: flex;
          align-items: center;
          gap: 16px;
          margin-bottom: 16px;
          padding: 12px;
          background: rgba(248, 250, 252, 0.8);
          border-radius: 12px;
          transition: all 0.2s ease;
        }

        .compatibility-item:hover, .advice-item:hover {
          background: rgba(241, 245, 249, 0.9);
          transform: translateX(4px);
        }

        .type-badge-small {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 48px;
          height: 32px;
          background: linear-gradient(135deg, #667eea, #764ba2);
          color: white;
          border-radius: 12px;
          font-size: 12px;
          font-weight: 800;
          flex-shrink: 0;
          box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
        }

        .type-name {
          font-size: 16px;
          font-weight: 600;
          color: #374151;
          flex: 1;
        }

        .advice-item .bullet {
          font-size: 20px;
          flex-shrink: 0;
        }

        .advice-item span:last-child {
          font-size: 16px;
          line-height: 1.6;
          color: #374151;
          flex: 1;
        }

        .lifestyle-card {
          border-left: 4px solid #f59e0b;
        }

        .health-card {
          border-left: 4px solid #059669;
        }

        /* Premium Preview Section */
        .premium-preview-section {
          background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
          padding: 60px 24px;
          position: relative;
          overflow: hidden;
        }

        .premium-preview-section::before {
          content: '';
          position: absolute;
          inset: 0;
          background:
            radial-gradient(circle at 30% 20%, rgba(102, 126, 234, 0.15) 0%, transparent 50%),
            radial-gradient(circle at 70% 80%, rgba(245, 158, 11, 0.1) 0%, transparent 50%);
          pointer-events: none;
        }

        .premium-preview-section .section-header {
          position: relative;
          z-index: 1;
        }

        .premium-preview-section .section-title {
          color: #fbbf24;
          -webkit-text-fill-color: #fbbf24;
          background: none;
        }

        .premium-preview-section .section-subtitle {
          color: rgba(255, 255, 255, 0.7);
        }

        .preview-tier-label {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 16px;
          margin-top: 32px;
          position: relative;
          z-index: 1;
          max-width: 1200px;
          margin-left: auto;
          margin-right: auto;
        }

        .tier-badge {
          display: inline-block;
          padding: 6px 16px;
          border-radius: 20px;
          font-size: 14px;
          font-weight: 700;
        }

        .tier-basic {
          background: linear-gradient(135deg, #667eea, #764ba2);
          color: white;
        }

        .tier-premium {
          background: linear-gradient(135deg, #f59e0b, #f97316);
          color: white;
        }

        .tier-family {
          background: linear-gradient(135deg, #10b981, #059669);
          color: white;
        }

        .tier-includes {
          color: rgba(255, 255, 255, 0.5);
          font-size: 13px;
        }

        .preview-card-wrapper {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 20px;
          max-width: 1200px;
          margin: 0 auto 16px;
          position: relative;
          z-index: 1;
        }

        .preview-card {
          background: rgba(255, 255, 255, 0.08);
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255, 255, 255, 0.12);
          border-radius: 16px;
          overflow: hidden;
          transition: transform 0.3s ease, border-color 0.3s ease;
        }

        .preview-card:hover {
          transform: translateY(-4px);
          border-color: rgba(255, 255, 255, 0.25);
        }

        .preview-card-header {
          padding: 16px 20px 12px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
        }

        .preview-card-header h3 {
          font-size: 16px;
          font-weight: 700;
          color: white;
          margin: 0;
        }

        .preview-card-body {
          padding: 16px 20px;
          position: relative;
        }

        .preview-visible-text {
          color: rgba(255, 255, 255, 0.85);
          font-size: 14px;
          line-height: 1.7;
          margin: 0 0 8px 0;
        }

        .preview-blurred-overlay {
          position: relative;
          filter: blur(6px);
          user-select: none;
          pointer-events: none;
          opacity: 0.5;
          max-height: 80px;
          overflow: hidden;
          transition: all 0.5s ease;
        }

        .preview-blurred-overlay.unlocked {
          filter: none !important;
          -webkit-filter: none !important;
          pointer-events: auto;
          user-select: auto;
          opacity: 1;
          max-height: none;
        }

        .blurred-text {
          color: rgba(255, 255, 255, 0.8);
          font-size: 13px;
          line-height: 1.6;
        }

        .blurred-text p {
          margin: 4px 0;
        }

        .preview-tags {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-bottom: 12px;
        }

        .preview-tag {
          display: inline-block;
          padding: 4px 12px;
          background: rgba(255, 255, 255, 0.1);
          border: 1px solid rgba(255, 255, 255, 0.15);
          border-radius: 16px;
          font-size: 12px;
          color: rgba(255, 255, 255, 0.8);
        }

        .radar-preview {
          position: relative;
        }

        .radar-bar-row {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 6px;
        }

        .radar-label {
          width: 90px;
          font-size: 12px;
          color: rgba(255, 255, 255, 0.7);
          text-align: right;
          flex-shrink: 0;
        }

        .radar-bar-bg {
          flex: 1;
          height: 8px;
          background: rgba(255, 255, 255, 0.1);
          border-radius: 4px;
          overflow: hidden;
        }

        .radar-bar-fill {
          height: 100%;
          background: linear-gradient(90deg, #667eea, #764ba2);
          border-radius: 4px;
          transition: width 0.5s ease;
        }

        .radar-value {
          width: 24px;
          font-size: 12px;
          color: rgba(255, 255, 255, 0.4);
          text-align: center;
        }

        /* Trial Badge */
        .trial-badge {
          display: inline-block;
          background: linear-gradient(135deg, #10b981, #14b8a6);
          color: white;
          font-size: 15px;
          font-weight: 700;
          padding: 10px 24px;
          border-radius: 24px;
          margin: 0 auto 24px;
          text-align: center;
          box-shadow: 0 4px 16px rgba(16, 185, 129, 0.4);
          animation: trialBadgePulse 2s ease-in-out infinite;
          position: relative;
          z-index: 1;
          max-width: 1200px;
        }

        @keyframes trialBadgePulse {
          0%, 100% { box-shadow: 0 4px 16px rgba(16, 185, 129, 0.4); }
          50% { box-shadow: 0 4px 24px rgba(16, 185, 129, 0.65); }
        }

        .price-amount-old {
          display: block;
          text-decoration: line-through;
          color: rgba(255, 255, 255, 0.4);
          font-size: 13px;
          margin-bottom: 2px;
        }

        .radar-blur {
          position: absolute;
          inset: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          filter: none;
          opacity: 1;
          max-height: none;
          background: rgba(26, 26, 46, 0.7);
          backdrop-filter: blur(4px);
          pointer-events: auto;
        }

        .radar-blur.unlocked {
          background: transparent;
          backdrop-filter: none;
        }

        .radar-blur .blurred-text {
          color: rgba(255, 255, 255, 0.6);
          font-size: 13px;
          text-align: center;
        }

        /* Purchase CTA in preview */
        .preview-cta {
          max-width: 600px;
          margin: 40px auto 0;
          position: relative;
          z-index: 1;
        }

        .preview-cta-inner {
          background: linear-gradient(135deg, rgba(245, 158, 11, 0.15), rgba(249, 115, 22, 0.15));
          border: 2px solid rgba(245, 158, 11, 0.4);
          border-radius: 24px;
          padding: 40px 32px;
          text-align: center;
        }

        .preview-cta-icon {
          font-size: 48px;
          margin-bottom: 16px;
        }

        .preview-cta-title {
          color: white;
          font-size: 22px;
          font-weight: 800;
          line-height: 1.5;
          margin: 0 0 12px 0;
        }

        .preview-cta-desc {
          color: rgba(255, 255, 255, 0.7);
          font-size: 14px;
          line-height: 1.7;
          margin: 0 0 24px 0;
        }

        .preview-cta-prices {
          display: flex;
          justify-content: center;
          gap: 16px;
          margin-bottom: 24px;
          flex-wrap: wrap;
        }

        .price-option {
          background: rgba(255, 255, 255, 0.08);
          border: 1px solid rgba(255, 255, 255, 0.15);
          border-radius: 12px;
          padding: 12px 20px;
          text-align: center;
          min-width: 100px;
          position: relative;
        }

        .price-option.price-popular {
          border-color: #f59e0b;
          background: rgba(245, 158, 11, 0.15);
        }

        .price-popular-badge {
          position: absolute;
          top: -10px;
          left: 50%;
          transform: translateX(-50%);
          background: #f59e0b;
          color: #1a1a2e;
          font-size: 10px;
          font-weight: 800;
          padding: 2px 10px;
          border-radius: 10px;
        }

        .price-tier-name {
          display: block;
          color: rgba(255, 255, 255, 0.6);
          font-size: 12px;
          margin-bottom: 4px;
        }

        .price-amount {
          display: block;
          color: white;
          font-size: 20px;
          font-weight: 800;
        }

        .preview-cta-button {
          background: linear-gradient(135deg, #f59e0b, #f97316);
          color: white;
          border: none;
          padding: 16px 48px;
          border-radius: 14px;
          font-size: 18px;
          font-weight: 800;
          cursor: pointer;
          transition: all 0.3s;
          box-shadow: 0 4px 20px rgba(245, 158, 11, 0.4);
        }

        .preview-cta-button:hover {
          transform: translateY(-3px);
          box-shadow: 0 8px 30px rgba(245, 158, 11, 0.5);
        }

        /* Result Footer Styles */
        .result-footer {
          background: #1e293b;
          color: white;
          padding: 40px 20px;
          margin-top: 60px;
          text-align: center;
        }

        .footer-content {
          max-width: 1200px;
          margin: 0 auto;
        }

        .footer-text {
          font-size: 16px;
          font-weight: 500;
          margin: 0;
          color: #e2e8f0;
        }

        .footer-email {
          color: #60a5fa;
          text-decoration: none;
          font-weight: 600;
          transition: color 0.2s ease;
        }

        .footer-email:hover {
          color: #93c5fd;
          text-decoration: underline;
        }

        /* Mobile Responsive */
        @media (max-width: 768px) {
          .hero-section {
            padding: 40px 16px 60px;
          }

          .type-badge {
            flex-direction: column;
            gap: 16px;
            padding: 20px;
          }

          .type-info {
            text-align: center;
          }

          .type-title {
            font-size: 36px;
          }

          .hero-title {
            font-size: 28px;
          }

          .hero-description {
            font-size: 18px;
          }

          .action-buttons {
            flex-direction: column;
            align-items: center;
          }

          .share-button, .home-button {
            width: 100%;
            max-width: 300px;
          }

          .analysis-section {
            padding: 0 16px 60px;
          }

          .analysis-grid {
            grid-template-columns: 1fr;
            gap: 24px;
          }

          .analysis-card {
            padding: 24px;
          }

          .modal-content {
            margin: 20px;
            min-width: unset;
            width: calc(100% - 40px);
          }

          .compatibility-section, .child-advice-section {
            padding: 40px 16px;
          }

          .section-title {
            font-size: 26px;
          }

          .section-subtitle {
            font-size: 16px;
          }

          .compatibility-grid {
            grid-template-columns: 1fr;
            gap: 24px;
          }

          .advice-grid {
            grid-template-columns: 1fr;
            gap: 24px;
          }

          .compatibility-card, .advice-card {
            padding: 24px;
          }

          .compatibility-item, .advice-item {
            gap: 12px;
            padding: 16px 12px;
          }

          .type-badge-small {
            width: 40px;
            height: 28px;
            font-size: 11px;
          }

          .type-name {
            font-size: 14px;
          }

          .advice-item span:last-child {
            font-size: 15px;
          }

          .result-footer {
            padding: 30px 20px;
            margin-top: 40px;
          }

          .footer-text {
            font-size: 14px;
          }

          .premium-preview-section {
            padding: 40px 16px;
          }

          .preview-card-wrapper {
            grid-template-columns: 1fr;
            gap: 16px;
          }

          .preview-cta-inner {
            padding: 32px 20px;
          }

          .preview-cta-title {
            font-size: 19px;
          }

          .preview-cta-prices {
            gap: 10px;
          }

          .price-option {
            padding: 10px 14px;
            min-width: 85px;
          }

          .price-amount {
            font-size: 17px;
          }

          .preview-cta-button {
            padding: 14px 36px;
            font-size: 16px;
            width: 100%;
          }

          .radar-label {
            width: 70px;
            font-size: 11px;
          }
        }
      `}</style>
      </div>
    </>
  );
}