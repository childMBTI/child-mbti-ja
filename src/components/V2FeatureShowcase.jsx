'use client';

import { useState, useEffect, useRef } from 'react';

export default function V2FeatureShowcase() {
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <section className="v2-showcase" ref={sectionRef}>
      <div className="v2-showcase-inner">
        <div className="v2-showcase-header">
          <h2 className="v2-showcase-title">v2.0 新機能</h2>
          <p className="v2-showcase-subtitle">
            AI精密分析エンジンで、お子さまの本当の性格を発見
          </p>
        </div>

        <div className="v2-cards-grid">
          {/* Card 1: Dimension Analysis */}
          <div className={`v2-card ${isVisible ? 'v2-card-visible' : ''}`} style={{ animationDelay: '0ms' }}>
            <div className="v2-card-icon">📊</div>
            <h3 className="v2-card-title">次元別精密分析</h3>
            <p className="v2-card-desc">4つの性格次元を数値で精密に可視化</p>

            <div className="dimension-chart">
              {[
                { left: 'E', right: 'I', leftPct: 35, rightPct: 65, delay: 0 },
                { left: 'S', right: 'N', leftPct: 42, rightPct: 58, delay: 200 },
                { left: 'T', right: 'F', leftPct: 28, rightPct: 72, delay: 400 },
                { left: 'J', right: 'P', leftPct: 61, rightPct: 39, delay: 600 },
              ].map((dim, i) => (
                <div className="dim-row" key={i}>
                  <span className="dim-label dim-label-left">{dim.left} {dim.leftPct}%</span>
                  <div className="dim-bar-track">
                    <div
                      className={`dim-bar-left ${isVisible ? 'dim-bar-animate' : ''}`}
                      style={{
                        '--target-width': `${dim.leftPct}%`,
                        animationDelay: `${dim.delay}ms`,
                      }}
                    />
                    <div
                      className={`dim-bar-right ${isVisible ? 'dim-bar-animate' : ''}`}
                      style={{
                        '--target-width': `${dim.rightPct}%`,
                        animationDelay: `${dim.delay}ms`,
                      }}
                    />
                  </div>
                  <span className="dim-label dim-label-right">{dim.rightPct}% {dim.right}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Card 2: Bayesian Probability */}
          <div className={`v2-card ${isVisible ? 'v2-card-visible' : ''}`} style={{ animationDelay: '150ms' }}>
            <div className="v2-card-icon">🧠</div>
            <h3 className="v2-card-title">ベイズ確率分析</h3>
            <p className="v2-card-desc">16タイプ全ての確率をAIが算出</p>

            <div className="bayes-chart">
              {[
                { type: 'INFP', pct: 42, isPrimary: true, delay: 0 },
                { type: 'INFJ', pct: 28, isPrimary: false, delay: 200 },
                { type: 'INTP', pct: 15, isPrimary: false, delay: 400 },
                { type: 'ENFP', pct: 10, isPrimary: false, delay: 600 },
              ].map((item, i) => (
                <div className={`bayes-row ${item.isPrimary ? 'bayes-primary' : ''}`} key={i}>
                  <span className="bayes-type">{item.type}</span>
                  <div className="bayes-bar-track">
                    <div
                      className={`bayes-bar ${isVisible ? 'bayes-bar-animate' : ''}`}
                      style={{
                        '--target-width': `${item.pct}%`,
                        animationDelay: `${item.delay}ms`,
                      }}
                    />
                  </div>
                  <span className="bayes-pct">{item.pct}%</span>
                </div>
              ))}
              <p className="bayes-note">16タイプ全ての確率を計算</p>
            </div>
          </div>

          {/* Card 3: Confidence Level */}
          <div className={`v2-card ${isVisible ? 'v2-card-visible' : ''}`} style={{ animationDelay: '300ms' }}>
            <div className="v2-card-icon">🎯</div>
            <h3 className="v2-card-title">信頼度レベル</h3>
            <p className="v2-card-desc">各次元の判定確度を明示</p>

            <div className="confidence-badges">
              {[
                { label: '明確', color: '#10B981', delay: 0 },
                { label: '普通', color: '#3B82F6', delay: 150 },
                { label: '弱い', color: '#F59E0B', delay: 300 },
                { label: '境界線', color: '#EF4444', delay: 450 },
              ].map((badge, i) => (
                <span
                  className={`conf-badge ${isVisible ? 'conf-badge-animate' : ''}`}
                  key={i}
                  style={{
                    '--badge-color': badge.color,
                    animationDelay: `${badge.delay}ms`,
                  }}
                >
                  {badge.label}
                </span>
              ))}
            </div>

            <div className="before-after">
              <div className="ba-block ba-before">
                <span className="ba-label">v1.0</span>
                <span className="ba-text">あなたはINTJです</span>
              </div>
              <div className="ba-arrow">→</div>
              <div className="ba-block ba-after">
                <span className="ba-label">v2.0</span>
                <span className="ba-text-v2">
                  INTJ <span className="ba-conf">信頼度: 明確 85%</span>
                </span>
                <div className="ba-conf-bar">
                  <div className={`ba-conf-fill ${isVisible ? 'ba-conf-animate' : ''}`} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .v2-showcase {
          padding: 100px 0;
          background: linear-gradient(180deg, #F0EDFF 0%, #F8FAFC 100%);
          position: relative;
          overflow: hidden;
        }

        .v2-showcase::before {
          content: '';
          position: absolute;
          top: -50%;
          left: -50%;
          width: 200%;
          height: 200%;
          background: radial-gradient(
            circle at 30% 50%,
            rgba(102, 126, 234, 0.06) 0%,
            transparent 50%
          ),
          radial-gradient(
            circle at 70% 50%,
            rgba(118, 75, 162, 0.06) 0%,
            transparent 50%
          );
          pointer-events: none;
        }

        .v2-showcase-inner {
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 20px;
          position: relative;
          z-index: 1;
        }

        .v2-showcase-header {
          text-align: center;
          margin-bottom: 64px;
        }

        .v2-showcase-title {
          font-size: clamp(2rem, 5vw, 3rem);
          font-weight: 900;
          margin: 0 0 16px;
          background: linear-gradient(135deg, #667eea, #764ba2, #f093fb);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          letter-spacing: -0.02em;
        }

        .v2-showcase-subtitle {
          font-size: clamp(1rem, 2.5vw, 1.25rem);
          color: #6B7280;
          margin: 0;
          line-height: 1.6;
        }

        .v2-cards-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 28px;
        }

        .v2-card {
          background: white;
          border: 1px solid #E5E7EB;
          border-radius: 20px;
          padding: 32px 24px;
          opacity: 0;
          transform: translateY(30px);
          transition: opacity 0.6s ease, transform 0.6s ease, box-shadow 0.3s ease;
          box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06);
        }

        .v2-card-visible {
          opacity: 1;
          transform: translateY(0);
        }

        .v2-card:hover {
          box-shadow: 0 12px 32px rgba(102, 126, 234, 0.15);
          border-color: rgba(102, 126, 234, 0.3);
        }

        .v2-card-icon {
          font-size: 40px;
          margin-bottom: 16px;
        }

        .v2-card-title {
          font-size: 22px;
          font-weight: 800;
          color: #1F2937;
          margin: 0 0 8px;
        }

        .v2-card-desc {
          font-size: 14px;
          color: #6B7280;
          margin: 0 0 24px;
          line-height: 1.5;
        }

        /* === Dimension Chart === */
        .dimension-chart {
          display: flex;
          flex-direction: column;
          gap: 14px;
        }

        .dim-row {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .dim-label {
          font-size: 11px;
          font-weight: 700;
          color: #374151;
          min-width: 52px;
          font-variant-numeric: tabular-nums;
        }

        .dim-label-left {
          text-align: right;
        }

        .dim-label-right {
          text-align: left;
        }

        .dim-bar-track {
          flex: 1;
          height: 22px;
          border-radius: 11px;
          background: #F3F4F6;
          display: flex;
          overflow: hidden;
          position: relative;
        }

        .dim-bar-left {
          height: 100%;
          width: 0;
          background: linear-gradient(90deg, #667eea, #7c8cf0);
          border-radius: 11px 0 0 11px;
        }

        .dim-bar-right {
          height: 100%;
          width: 0;
          background: linear-gradient(90deg, #a855f7, #764ba2);
          border-radius: 0 11px 11px 0;
        }

        .dim-bar-animate {
          animation: growWidth 1s ease-out forwards;
        }

        @keyframes growWidth {
          from { width: 0; }
          to { width: var(--target-width); }
        }

        /* === Bayesian Chart === */
        .bayes-chart {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .bayes-row {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .bayes-type {
          font-size: 13px;
          font-weight: 700;
          color: #374151;
          min-width: 44px;
          font-family: monospace;
        }

        .bayes-primary .bayes-type {
          color: #D97706;
        }

        .bayes-bar-track {
          flex: 1;
          height: 20px;
          border-radius: 10px;
          background: #F3F4F6;
          overflow: hidden;
        }

        .bayes-bar {
          height: 100%;
          width: 0;
          border-radius: 10px;
          background: linear-gradient(90deg, #667eea, #764ba2);
        }

        .bayes-primary .bayes-bar {
          background: linear-gradient(90deg, #F59E0B, #D97706);
          box-shadow: 0 0 12px rgba(245, 158, 11, 0.25);
        }

        .bayes-bar-animate {
          animation: growWidth 1s ease-out forwards;
        }

        .bayes-pct {
          font-size: 13px;
          font-weight: 700;
          color: #6B7280;
          min-width: 36px;
          text-align: right;
          font-variant-numeric: tabular-nums;
        }

        .bayes-primary .bayes-pct {
          color: #D97706;
        }

        .bayes-note {
          font-size: 12px;
          color: #9CA3AF;
          margin: 6px 0 0;
          text-align: center;
          font-style: italic;
        }

        /* === Confidence Badges === */
        .confidence-badges {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          margin-bottom: 24px;
          justify-content: center;
        }

        .conf-badge {
          padding: 6px 14px;
          border-radius: 50px;
          font-size: 13px;
          font-weight: 700;
          color: var(--badge-color);
          background: white;
          border: 1px solid var(--badge-color);
          opacity: 0;
          transform: scale(0.7);
        }

        .conf-badge-animate {
          animation: pulseIn 0.5s ease-out forwards;
        }

        @keyframes pulseIn {
          0% {
            opacity: 0;
            transform: scale(0.7);
          }
          60% {
            opacity: 1;
            transform: scale(1.1);
          }
          100% {
            opacity: 1;
            transform: scale(1);
          }
        }

        /* === Before / After === */
        .before-after {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .ba-block {
          flex: 1;
          padding: 14px 12px;
          border-radius: 12px;
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .ba-before {
          background: #F9FAFB;
          border: 1px solid #E5E7EB;
        }

        .ba-after {
          background: rgba(102, 126, 234, 0.08);
          border: 1px solid rgba(102, 126, 234, 0.2);
        }

        .ba-label {
          font-size: 10px;
          font-weight: 700;
          text-transform: uppercase;
          color: #9CA3AF;
          letter-spacing: 0.05em;
        }

        .ba-text {
          font-size: 13px;
          color: #9CA3AF;
        }

        .ba-text-v2 {
          font-size: 13px;
          color: #1F2937;
          font-weight: 600;
        }

        .ba-conf {
          font-size: 11px;
          color: #10B981;
          font-weight: 500;
        }

        .ba-arrow {
          font-size: 20px;
          color: #D1D5DB;
          flex-shrink: 0;
        }

        .ba-conf-bar {
          height: 4px;
          border-radius: 2px;
          background: #E5E7EB;
          overflow: hidden;
          margin-top: 2px;
        }

        .ba-conf-fill {
          height: 100%;
          width: 0;
          border-radius: 2px;
          background: linear-gradient(90deg, #10B981, #34D399);
        }

        .ba-conf-animate {
          animation: growWidth 1.2s ease-out 0.8s forwards;
          --target-width: 85%;
        }

        /* === Responsive === */
        @media (max-width: 768px) {
          .v2-showcase {
            padding: 60px 0;
          }

          .v2-showcase-header {
            margin-bottom: 40px;
          }

          .v2-cards-grid {
            grid-template-columns: 1fr;
            gap: 20px;
          }

          .v2-card {
            padding: 28px 20px;
          }

          .before-after {
            flex-direction: column;
            gap: 8px;
          }

          .ba-arrow {
            transform: rotate(90deg);
          }

          .dim-label {
            font-size: 10px;
            min-width: 44px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .v2-card,
          .dim-bar-left,
          .dim-bar-right,
          .bayes-bar,
          .conf-badge,
          .ba-conf-fill {
            animation: none !important;
            transition: none !important;
          }

          .dim-bar-animate {
            width: var(--target-width) !important;
          }

          .bayes-bar-animate {
            width: var(--target-width) !important;
          }

          .conf-badge-animate {
            opacity: 1 !important;
            transform: scale(1) !important;
          }

          .ba-conf-animate {
            width: 85% !important;
          }

          .v2-card {
            opacity: 1 !important;
            transform: translateY(0) !important;
          }
        }
      `}</style>
    </section>
  );
}
