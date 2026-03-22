'use client';
import { useState, useEffect } from 'react';

const CONFETTI_COLORS = [
  '#7C3AED', '#F59E0B', '#EC4899', '#10B981', '#3B82F6',
  '#F97316', '#8B5CF6', '#06B6D4', '#EF4444', '#84CC16',
];

const CONFETTI_COUNT = 28;

const confettiItems = Array.from({ length: CONFETTI_COUNT }, (_, i) => ({
  id: i,
  color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
  left: `${(i * 37 + 7) % 100}%`,
  size: `${8 + (i % 6) * 2}px`,
  delay: `${(i * 0.18) % 3}s`,
  duration: `${2.8 + (i % 5) * 0.4}s`,
  shape: i % 3 === 0 ? 'circle' : i % 3 === 1 ? 'square' : 'triangle',
}));

const DIMENSIONS = [
  { left: 'E 外向', right: 'I 内向', leftPct: 35, rightPct: 65, delay: '0s' },
  { left: 'S 感覚', right: 'N 直観', leftPct: 45, rightPct: 55, delay: '0.3s' },
  { left: 'T 思考', right: 'F 感情', leftPct: 30, rightPct: 70, delay: '0.6s' },
  { left: 'J 判断', right: 'P 知覚', leftPct: 60, rightPct: 40, delay: '0.9s' },
];

const BAYES_CARDS = [
  { type: 'INFP', pct: 42, primary: true, delay: '0s' },
  { type: 'INFJ', pct: 28, primary: false, delay: '0.15s' },
  { type: 'INTP', pct: 15, primary: false, delay: '0.3s' },
  { type: 'ENFP', pct: 10, primary: false, delay: '0.45s' },
];

const REPORT_TIERS = [
  {
    name: 'ベーシック',
    strikePrice: '¥500',
    preview: '性格サマリー・基本特性・学習スタイルの傾向',
    color: '#667eea',
    delay: '0s',
    icon: '📄',
  },
  {
    name: 'プレミアム',
    strikePrice: '¥1,000',
    preview: '保護者ガイド・詳細分析・成長アドバイス',
    color: '#F59E0B',
    delay: '0.25s',
    icon: '⭐',
  },
  {
    name: 'ファミリー',
    strikePrice: '¥1,500',
    preview: '兄弟姉妹ダイナミクス・家族関係マップ',
    color: '#EC4899',
    delay: '0.5s',
    icon: '👨‍👩‍👧',
  },
];

const FAKE_HISTORY = [
  { type: 'INFP', date: '2026年2月10日' },
  { type: 'INFJ', date: '2025年11月3日' },
  { type: 'INTP', date: '2025年7月22日' },
];

export default function FirstLoginTutorial({ onComplete }) {
  const [step, setStep] = useState(0);
  const [exiting, setExiting] = useState(false);
  const [barsReady, setBarsReady] = useState(false);
  const [bayesReady, setBayesReady] = useState(false);
  const [reportsReady, setReportsReady] = useState(false);

  const totalSteps = 5;

  useEffect(() => {
    setBarsReady(false);
    setBayesReady(false);
    setReportsReady(false);

    if (step === 1) {
      const t = setTimeout(() => setBarsReady(true), 80);
      return () => clearTimeout(t);
    }
    if (step === 2) {
      const t = setTimeout(() => setBayesReady(true), 80);
      return () => clearTimeout(t);
    }
    if (step === 3) {
      const t = setTimeout(() => setReportsReady(true), 80);
      return () => clearTimeout(t);
    }
  }, [step]);

  const goNext = () => {
    if (step < totalSteps - 1) {
      setExiting(true);
      setTimeout(() => {
        setStep((s) => s + 1);
        setExiting(false);
      }, 220);
    } else {
      onComplete();
    }
  };

  const handleSkip = () => {
    onComplete();
  };

  return (
    <div className="tutorial-overlay">
      {/* Animated background gradient */}
      <div className="tutorial-bg-glow" aria-hidden="true" />

      <div className={`tutorial-card ${exiting ? 'card-exit' : 'card-enter'}`}>

        {/* ===== STEP 0: Welcome ===== */}
        {step === 0 && (
          <div className="step-content">
            {/* Confetti */}
            <div className="confetti-container" aria-hidden="true">
              {confettiItems.map((c) => (
                <div
                  key={c.id}
                  className="confetti-piece"
                  style={{
                    left: c.left,
                    width: c.size,
                    height: c.size,
                    background: c.shape === 'triangle' ? 'transparent' : c.color,
                    borderRadius: c.shape === 'circle' ? '50%' : c.shape === 'square' ? '2px' : '0',
                    borderLeft: c.shape === 'triangle' ? `${parseInt(c.size) / 2}px solid transparent` : 'none',
                    borderRight: c.shape === 'triangle' ? `${parseInt(c.size) / 2}px solid transparent` : 'none',
                    borderBottom: c.shape === 'triangle' ? `${parseInt(c.size)}px solid ${c.color}` : 'none',
                    animationDelay: c.delay,
                    animationDuration: c.duration,
                  }}
                />
              ))}
            </div>

            <div className="step0-emoji">🎉</div>
            <h2 className="step-title">こどもMBTI v2.0へようこそ！</h2>
            <p className="step-desc">
              精密分析エンジンを搭載し、お子さまの性格をより正確に分析できるようになりました
            </p>

            <div className="feature-icons-row">
              <div className="feature-icon-item">
                <span className="feature-icon">📊</span>
                <span className="feature-icon-label">次元別分析</span>
              </div>
              <div className="feature-icon-item">
                <span className="feature-icon">🧠</span>
                <span className="feature-icon-label">精密エンジン</span>
              </div>
              <div className="feature-icon-item">
                <span className="feature-icon">🎯</span>
                <span className="feature-icon-label">確率算出</span>
              </div>
            </div>
          </div>
        )}

        {/* ===== STEP 1: Dimension Analysis ===== */}
        {step === 1 && (
          <div className="step-content">
            <div className="step-eyebrow">新機能</div>
            <h2 className="step-title">次元別精密分析</h2>
            <p className="step-desc">
              4つの次元それぞれの傾向を数値で可視化。どちらに何%傾いているかが一目瞭然。
            </p>

            <div className="dims-list">
              {DIMENSIONS.map((dim, i) => (
                <div key={i} className="dim-row">
                  <div className="dim-labels">
                    <span className="dim-label-left">{dim.left}</span>
                    <span className="dim-label-right">{dim.right}</span>
                  </div>
                  <div className="dim-track">
                    <div
                      className="dim-bar-left"
                      style={{
                        width: barsReady ? `${dim.leftPct}%` : '0%',
                        transitionDelay: dim.delay,
                      }}
                    />
                    <div
                      className="dim-bar-right"
                      style={{
                        width: barsReady ? `${dim.rightPct}%` : '0%',
                        transitionDelay: dim.delay,
                      }}
                    />
                  </div>
                  <div
                    className="dim-confidence"
                    style={{
                      opacity: barsReady ? 1 : 0,
                      transitionDelay: `calc(${dim.delay} + 0.5s)`,
                    }}
                  >
                    <span className="confidence-badge">明確</span>
                    <span className="dim-pct-right">{dim.rightPct}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ===== STEP 2: Bayes Analysis ===== */}
        {step === 2 && (
          <div className="step-content">
            <div className="step-eyebrow">ベイズ推定</div>
            <h2 className="step-title">ベイズ確率分析</h2>
            <p className="step-desc">
              単一タイプではなく、全16タイプの確率を算出してより正確な結果をお届けします
            </p>

            <div className="bayes-grid">
              {BAYES_CARDS.map((card) => (
                <div
                  key={card.type}
                  className={`bayes-card ${card.primary ? 'bayes-card-primary' : ''}`}
                  style={{
                    opacity: bayesReady ? 1 : 0,
                    transform: bayesReady ? 'translateY(0)' : 'translateY(24px)',
                    transitionDelay: card.delay,
                  }}
                >
                  <span className="bayes-type">{card.type}</span>
                  <span className="bayes-pct">{card.pct}%</span>
                  {card.primary && <span className="bayes-primary-badge">最有力</span>}
                </div>
              ))}
            </div>

            <p className="bayes-footnote">残り5%は他の12タイプに分布</p>
          </div>
        )}

        {/* ===== STEP 3: Reports ===== */}
        {step === 3 && (
          <div className="step-content">
            <div className="golden-banner">🎁 全プラン無料体験実施中！</div>
            <h2 className="step-title">詳細レポート無料体験</h2>
            <p className="step-desc">
              テスト後、3種類のレポートを無料でお試しいただけます
            </p>

            <div className="reports-grid">
              {REPORT_TIERS.map((tier) => (
                <div
                  key={tier.name}
                  className="report-card"
                  style={{
                    filter: reportsReady ? 'blur(0)' : 'blur(12px)',
                    opacity: reportsReady ? 1 : 0.3,
                    transitionDelay: tier.delay,
                    borderColor: tier.color + '55',
                  }}
                >
                  <span className="report-icon">{tier.icon}</span>
                  <span className="report-name">{tier.name}</span>
                  <span
                    className="report-strike"
                    style={{ color: tier.color }}
                  >
                    <s>{tier.strikePrice}</s>
                    <span className="report-free">無料</span>
                  </span>
                  <p className="report-preview">{tier.preview}</p>
                </div>
              ))}
            </div>

            <button className="report-cta-btn" onClick={goNext}>
              テスト後に無料体験 →
            </button>
          </div>
        )}

        {/* ===== STEP 4: Dashboard ===== */}
        {step === 4 && (
          <div className="step-content">
            <div className="step-eyebrow">マイページ</div>
            <h2 className="step-title">マイページ活用法</h2>
            <p className="step-desc">
              テスト結果の履歴管理、レポートダウンロード、お友達紹介が可能です
            </p>

            {/* CSS-only dashboard mockup */}
            <div className="dash-mockup">
              <div className="dash-mockup-header">
                <span className="dash-mockup-logo">🌟 こどもMBTI</span>
                <span className="dash-mockup-tag">マイページ</span>
              </div>

              <div className="dash-mockup-section">
                <div className="dash-mockup-section-title">📚 テスト履歴</div>
                {FAKE_HISTORY.map((h, i) => (
                  <div key={i} className="dash-mockup-row" style={{ animationDelay: `${i * 0.1}s` }}>
                    <div className="dash-mockup-badge">{h.type}</div>
                    <div className="dash-mockup-info">
                      <span className="dash-mockup-type">{h.type} タイプ</span>
                      <span className="dash-mockup-date">{h.date}</span>
                    </div>
                    <span className="dash-mockup-link">結果を見る →</span>
                  </div>
                ))}
              </div>

              <div className="dash-mockup-footer">
                <div className="dash-mockup-feature">
                  <span>📥</span>
                  <span>レポートDL</span>
                </div>
                <div className="dash-mockup-feature">
                  <span>👥</span>
                  <span>お友達紹介</span>
                </div>
                <div className="dash-mockup-feature">
                  <span>🗺️</span>
                  <span>関係マップ</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ===== NAVIGATION ===== */}
        <div className="tutorial-nav">
          <button className="btn-skip" onClick={handleSkip} aria-label="チュートリアルをスキップ">
            スキップ
          </button>

          <div className="progress-dots" role="tablist" aria-label="チュートリアルの進行状況">
            {Array.from({ length: totalSteps }, (_, i) => (
              <button
                key={i}
                className={`dot ${i === step ? 'dot-active' : ''}`}
                onClick={() => setStep(i)}
                aria-label={`ステップ ${i + 1}`}
                role="tab"
                aria-selected={i === step}
              />
            ))}
          </div>

          <button className="btn-next" onClick={goNext} aria-label={step === totalSteps - 1 ? 'はじめましょう' : '次へ'}>
            {step === totalSteps - 1 ? 'はじめましょう！' : '次へ'}
          </button>
        </div>
      </div>

      <style jsx>{`
        /* ===== KEYFRAMES ===== */
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes fadeInUp {
          from { transform: translateY(30px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }

        @keyframes bounceIn {
          0% { transform: scale(0); opacity: 0; }
          55% { transform: scale(1.22); opacity: 1; }
          75% { transform: scale(0.92); }
          100% { transform: scale(1); }
        }

        @keyframes growWidth {
          from { width: 0; }
        }

        @keyframes blurReveal {
          from { filter: blur(12px); opacity: 0.3; }
          to { filter: blur(0); opacity: 1; }
        }

        @keyframes pulseGlow {
          0%, 100% { box-shadow: 0 0 10px rgba(124, 58, 237, 0.3); }
          50% { box-shadow: 0 0 28px rgba(124, 58, 237, 0.65); }
        }

        @keyframes confettiFall {
          0% { transform: translateY(-100vh) rotate(0deg); opacity: 1; }
          85% { opacity: 0.9; }
          100% { transform: translateY(110vh) rotate(720deg); opacity: 0; }
        }

        @keyframes gradientShift {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }

        @keyframes cardEnter {
          from { opacity: 0; transform: translateY(24px) scale(0.97); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }

        @keyframes cardExit {
          from { opacity: 1; transform: translateY(0) scale(1); }
          to { opacity: 0; transform: translateY(-16px) scale(0.97); }
        }

        @keyframes rowSlideIn {
          from { opacity: 0; transform: translateX(-12px); }
          to { opacity: 1; transform: translateX(0); }
        }

        @keyframes glowPulse {
          0%, 100% { opacity: 0.6; }
          50% { opacity: 1; }
        }

        /* ===== OVERLAY ===== */
        .tutorial-overlay {
          position: fixed;
          inset: 0;
          z-index: 9999;
          background: rgba(10, 10, 30, 0.95);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 16px;
          animation: fadeIn 0.35s ease forwards;
          font-family: 'Helvetica Neue', 'Hiragino Kaku Gothic ProN', 'Meiryo', sans-serif;
        }

        .tutorial-bg-glow {
          position: absolute;
          inset: 0;
          background: radial-gradient(ellipse 80% 60% at 20% 30%, rgba(124, 58, 237, 0.18) 0%, transparent 60%),
                      radial-gradient(ellipse 60% 50% at 80% 70%, rgba(245, 158, 11, 0.12) 0%, transparent 60%),
                      radial-gradient(ellipse 50% 40% at 50% 50%, rgba(236, 72, 153, 0.08) 0%, transparent 60%);
          background-size: 200% 200%;
          animation: gradientShift 8s ease infinite;
          pointer-events: none;
        }

        /* ===== CARD ===== */
        .tutorial-card {
          position: relative;
          width: 100%;
          max-width: 600px;
          background: rgba(255, 255, 255, 0.075);
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.14);
          border-radius: 28px;
          padding: 44px 40px 32px;
          box-shadow: 0 32px 80px rgba(0, 0, 0, 0.6), 0 0 0 1px rgba(124, 58, 237, 0.15);
          animation: pulseGlow 4s ease-in-out infinite;
          overflow: hidden;
        }

        .card-enter {
          animation: cardEnter 0.3s cubic-bezier(0.34, 1.56, 0.64, 1) forwards, pulseGlow 4s ease-in-out 0.3s infinite;
        }

        .card-exit {
          animation: cardExit 0.22s ease forwards;
        }

        /* ===== STEP CONTENT ===== */
        .step-content {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          gap: 20px;
          min-height: 340px;
          justify-content: center;
        }

        .step-eyebrow {
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          color: #F59E0B;
          background: rgba(245, 158, 11, 0.12);
          border: 1px solid rgba(245, 158, 11, 0.3);
          padding: 5px 14px;
          border-radius: 20px;
          animation: fadeInUp 0.4s ease forwards;
        }

        .step-title {
          font-size: clamp(1.4rem, 4vw, 1.75rem);
          font-weight: 800;
          color: white;
          margin: 0;
          letter-spacing: -0.03em;
          line-height: 1.25;
          background: linear-gradient(135deg, #fff 0%, #d8b4fe 60%, #F59E0B 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          animation: fadeInUp 0.4s ease 0.05s both;
        }

        .step-desc {
          font-size: 15px;
          color: rgba(255, 255, 255, 0.6);
          line-height: 1.7;
          margin: 0;
          max-width: 440px;
          animation: fadeInUp 0.4s ease 0.1s both;
        }

        /* ===== STEP 0: CONFETTI + FEATURES ===== */
        .confetti-container {
          position: absolute;
          inset: 0;
          pointer-events: none;
          overflow: hidden;
          border-radius: 28px;
        }

        .confetti-piece {
          position: absolute;
          top: 0;
          animation: confettiFall linear infinite;
        }

        .step0-emoji {
          font-size: 72px;
          line-height: 1;
          animation: bounceIn 0.65s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
          filter: drop-shadow(0 8px 24px rgba(245, 158, 11, 0.5));
        }

        .feature-icons-row {
          display: flex;
          gap: 24px;
          justify-content: center;
          margin-top: 8px;
          animation: fadeInUp 0.45s ease 0.2s both;
        }

        .feature-icon-item {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
        }

        .feature-icon {
          font-size: 36px;
          line-height: 1;
          filter: drop-shadow(0 4px 12px rgba(124, 58, 237, 0.4));
        }

        .feature-icon-label {
          font-size: 12px;
          font-weight: 600;
          color: rgba(255, 255, 255, 0.55);
          letter-spacing: 0.03em;
        }

        /* ===== STEP 1: DIMENSIONS ===== */
        .dims-list {
          width: 100%;
          display: flex;
          flex-direction: column;
          gap: 14px;
          text-align: left;
          animation: fadeInUp 0.4s ease 0.15s both;
        }

        .dim-row {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .dim-labels {
          display: flex;
          justify-content: space-between;
          font-size: 12px;
          font-weight: 700;
          color: rgba(255, 255, 255, 0.7);
          letter-spacing: 0.04em;
        }

        .dim-track {
          display: flex;
          height: 10px;
          border-radius: 10px;
          overflow: hidden;
          background: rgba(255, 255, 255, 0.08);
          gap: 2px;
        }

        .dim-bar-left {
          height: 100%;
          border-radius: 10px 0 0 10px;
          background: linear-gradient(90deg, #7C3AED, #a78bfa);
          transition: width 0.9s cubic-bezier(0.34, 1.2, 0.64, 1);
        }

        .dim-bar-right {
          height: 100%;
          border-radius: 0 10px 10px 0;
          background: linear-gradient(90deg, #F59E0B, #fbbf24);
          transition: width 0.9s cubic-bezier(0.34, 1.2, 0.64, 1);
        }

        .dim-confidence {
          display: flex;
          align-items: center;
          gap: 8px;
          justify-content: flex-end;
          transition: opacity 0.4s ease;
        }

        .confidence-badge {
          font-size: 10px;
          font-weight: 700;
          color: #10B981;
          background: rgba(16, 185, 129, 0.15);
          border: 1px solid rgba(16, 185, 129, 0.35);
          padding: 2px 8px;
          border-radius: 20px;
          letter-spacing: 0.04em;
          animation: glowPulse 2s ease-in-out infinite;
        }

        .dim-pct-right {
          font-size: 11px;
          font-weight: 700;
          color: #fbbf24;
        }

        /* ===== STEP 2: BAYES ===== */
        .bayes-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
          width: 100%;
          animation: fadeIn 0.3s ease forwards;
        }

        .bayes-card {
          background: rgba(255, 255, 255, 0.06);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 16px;
          padding: 18px 16px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 6px;
          transition: all 0.5s cubic-bezier(0.34, 1.2, 0.64, 1);
          position: relative;
          overflow: hidden;
        }

        .bayes-card-primary {
          background: rgba(124, 58, 237, 0.18);
          border-color: rgba(124, 58, 237, 0.45);
          box-shadow: 0 0 24px rgba(124, 58, 237, 0.2);
        }

        .bayes-type {
          font-size: 18px;
          font-weight: 800;
          color: white;
          letter-spacing: -0.02em;
        }

        .bayes-pct {
          font-size: 28px;
          font-weight: 800;
          background: linear-gradient(135deg, #a78bfa, #7C3AED);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          line-height: 1;
        }

        .bayes-primary-badge {
          font-size: 10px;
          font-weight: 700;
          color: #F59E0B;
          background: rgba(245, 158, 11, 0.15);
          border: 1px solid rgba(245, 158, 11, 0.35);
          padding: 2px 8px;
          border-radius: 20px;
          letter-spacing: 0.06em;
        }

        .bayes-footnote {
          font-size: 12px;
          color: rgba(255, 255, 255, 0.38);
          margin: 0;
          font-weight: 500;
          animation: fadeInUp 0.4s ease 0.6s both;
        }

        /* ===== STEP 3: REPORTS ===== */
        .golden-banner {
          background: linear-gradient(135deg, #F59E0B, #D97706);
          color: #000;
          font-size: 14px;
          font-weight: 800;
          padding: 10px 20px;
          border-radius: 20px;
          letter-spacing: 0.02em;
          box-shadow: 0 4px 20px rgba(245, 158, 11, 0.45);
          animation: bounceIn 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
        }

        .reports-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 10px;
          width: 100%;
        }

        .report-card {
          background: rgba(255, 255, 255, 0.06);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 16px;
          padding: 18px 14px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
          transition: filter 0.8s cubic-bezier(0.34, 1, 0.64, 1), opacity 0.8s ease;
        }

        .report-icon {
          font-size: 28px;
          line-height: 1;
        }

        .report-name {
          font-size: 13px;
          font-weight: 800;
          color: white;
          letter-spacing: -0.01em;
        }

        .report-strike {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 13px;
          font-weight: 700;
        }

        .report-free {
          font-size: 13px;
          font-weight: 800;
          color: #10B981;
        }

        .report-preview {
          font-size: 10px;
          color: rgba(255, 255, 255, 0.45);
          line-height: 1.5;
          text-align: center;
          margin: 0;
        }

        .report-cta-btn {
          background: linear-gradient(135deg, #7C3AED, #a855f7);
          color: white;
          border: none;
          padding: 14px 28px;
          border-radius: 14px;
          font-size: 15px;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.25s ease;
          box-shadow: 0 6px 20px rgba(124, 58, 237, 0.45);
          animation: fadeInUp 0.4s ease 0.7s both;
        }

        .report-cta-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 10px 28px rgba(124, 58, 237, 0.6);
        }

        /* ===== STEP 4: DASHBOARD MOCKUP ===== */
        .dash-mockup {
          width: 100%;
          background: rgba(15, 12, 41, 0.7);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 18px;
          overflow: hidden;
          animation: fadeInUp 0.4s ease 0.15s both;
        }

        .dash-mockup-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 14px 18px;
          background: rgba(255, 255, 255, 0.05);
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
        }

        .dash-mockup-logo {
          font-size: 14px;
          font-weight: 700;
          color: white;
        }

        .dash-mockup-tag {
          font-size: 10px;
          font-weight: 700;
          color: #a78bfa;
          background: rgba(167, 139, 250, 0.12);
          border: 1px solid rgba(167, 139, 250, 0.25);
          padding: 3px 10px;
          border-radius: 20px;
          letter-spacing: 0.05em;
        }

        .dash-mockup-section {
          padding: 12px 14px;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .dash-mockup-section-title {
          font-size: 12px;
          font-weight: 700;
          color: rgba(255, 255, 255, 0.5);
          padding-bottom: 4px;
          letter-spacing: 0.04em;
        }

        .dash-mockup-row {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 10px 12px;
          background: rgba(255, 255, 255, 0.04);
          border: 1px solid rgba(255, 255, 255, 0.07);
          border-radius: 10px;
          animation: rowSlideIn 0.35s ease both;
        }

        .dash-mockup-badge {
          width: 36px;
          height: 36px;
          border-radius: 10px;
          background: linear-gradient(135deg, #667eea, #764ba2);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 10px;
          font-weight: 800;
          color: white;
          flex-shrink: 0;
        }

        .dash-mockup-info {
          display: flex;
          flex-direction: column;
          gap: 2px;
          flex: 1;
          text-align: left;
        }

        .dash-mockup-type {
          font-size: 13px;
          font-weight: 700;
          color: rgba(255, 255, 255, 0.85);
        }

        .dash-mockup-date {
          font-size: 10px;
          color: rgba(255, 255, 255, 0.35);
        }

        .dash-mockup-link {
          font-size: 11px;
          font-weight: 700;
          color: #a78bfa;
          white-space: nowrap;
        }

        .dash-mockup-footer {
          display: flex;
          border-top: 1px solid rgba(255, 255, 255, 0.07);
          padding: 12px 14px;
          gap: 0;
        }

        .dash-mockup-feature {
          flex: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 4px;
          font-size: 11px;
          color: rgba(255, 255, 255, 0.45);
          font-weight: 600;
          padding: 6px 0;
          border-right: 1px solid rgba(255, 255, 255, 0.06);
        }

        .dash-mockup-feature:last-child {
          border-right: none;
        }

        /* ===== NAVIGATION ===== */
        .tutorial-nav {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-top: 28px;
          padding-top: 20px;
          border-top: 1px solid rgba(255, 255, 255, 0.08);
        }

        .btn-skip {
          background: none;
          border: none;
          color: rgba(255, 255, 255, 0.35);
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          padding: 10px 8px;
          transition: color 0.2s ease;
          font-family: inherit;
        }

        .btn-skip:hover {
          color: rgba(255, 255, 255, 0.6);
        }

        .progress-dots {
          display: flex;
          gap: 8px;
          align-items: center;
        }

        .dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          border: 2px solid rgba(255, 255, 255, 0.3);
          background: transparent;
          cursor: pointer;
          padding: 0;
          transition: all 0.3s ease;
        }

        .dot-active {
          background: #7C3AED;
          border-color: #7C3AED;
          box-shadow: 0 0 10px rgba(124, 58, 237, 0.6);
          width: 20px;
          border-radius: 4px;
        }

        .btn-next {
          background: linear-gradient(135deg, #7C3AED, #a855f7);
          color: white;
          border: none;
          padding: 12px 24px;
          border-radius: 12px;
          font-size: 15px;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.2s ease;
          box-shadow: 0 4px 16px rgba(124, 58, 237, 0.4);
          font-family: inherit;
          white-space: nowrap;
        }

        .btn-next:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 24px rgba(124, 58, 237, 0.55);
        }

        .btn-next:active {
          transform: translateY(0);
        }

        /* ===== RESPONSIVE ===== */
        @media (max-width: 768px) {
          .tutorial-card {
            padding: 32px 24px 24px;
            border-radius: 22px;
          }

          .step-content {
            min-height: 300px;
            gap: 16px;
          }

          .step0-emoji {
            font-size: 56px;
          }

          .feature-icons-row {
            gap: 16px;
          }

          .feature-icon {
            font-size: 28px;
          }

          .reports-grid {
            grid-template-columns: repeat(3, 1fr);
            gap: 8px;
          }

          .report-card {
            padding: 14px 10px;
          }

          .report-icon {
            font-size: 22px;
          }

          .report-name {
            font-size: 11px;
          }

          .report-preview {
            font-size: 9px;
          }

          .bayes-grid {
            gap: 8px;
          }

          .bayes-pct {
            font-size: 22px;
          }

          .btn-next {
            padding: 11px 18px;
            font-size: 14px;
          }

          .report-cta-btn {
            padding: 12px 20px;
            font-size: 14px;
          }
        }

        @media (max-width: 480px) {
          .reports-grid {
            grid-template-columns: 1fr;
          }

          .report-card {
            flex-direction: row;
            text-align: left;
            padding: 12px 14px;
          }

          .report-preview {
            text-align: left;
          }

          .bayes-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        /* Respect reduced motion */
        @media (prefers-reduced-motion: reduce) {
          .confetti-piece,
          .tutorial-bg-glow,
          .tutorial-card,
          .card-enter,
          .card-exit {
            animation: none;
          }
          .dim-bar-left,
          .dim-bar-right {
            transition: none;
          }
        }
      `}</style>
    </div>
  );
}
