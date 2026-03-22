'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function V2LaunchPopup({ onClose }) {
  const router = useRouter();
  const [isEntering, setIsEntering] = useState(false);
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    // Trigger entry animation on mount
    requestAnimationFrame(() => setIsEntering(true));
  }, []);

  const handleClose = () => {
    setIsExiting(true);
    setTimeout(() => {
      if (onClose) onClose();
    }, 300);
  };

  const handleNavigate = (path) => {
    handleClose();
    setTimeout(() => {
      router.push(path);
    }, 320);
  };

  return (
    <div
      className={`popup-overlay ${isEntering ? 'popup-overlay-visible' : ''} ${isExiting ? 'popup-overlay-exit' : ''}`}
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-label="v2.0 リリースのお知らせ"
    >
      <div
        className={`popup-card ${isEntering ? 'popup-card-visible' : ''} ${isExiting ? 'popup-card-exit' : ''}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button className="popup-close" onClick={handleClose} aria-label="閉じる">
          ✕
        </button>

        {/* Header */}
        <div className="popup-header">
          <span className="popup-rocket">🚀</span>
          <h2 className="popup-title">v2.0 正式リリース!</h2>
        </div>

        {/* Feature list */}
        <div className="popup-features">
          <div className="popup-feature">
            <span className="popup-feature-icon">📊</span>
            <div className="popup-feature-text">
              <span className="popup-feature-name">次元別精密分析</span>
              <span className="popup-feature-desc">4次元の性格を数値で可視化</span>
            </div>
          </div>
          <div className="popup-feature">
            <span className="popup-feature-icon">🧠</span>
            <div className="popup-feature-text">
              <span className="popup-feature-name">ベイズ確率分析</span>
              <span className="popup-feature-desc">16タイプ全ての確率を計算</span>
            </div>
          </div>
          <div className="popup-feature">
            <span className="popup-feature-icon">🎁</span>
            <div className="popup-feature-text">
              <span className="popup-feature-name">無料体験実施中</span>
              <span className="popup-feature-desc">全プレミアムレポートが無料</span>
            </div>
          </div>
        </div>

        {/* Highlight box */}
        <div className="popup-highlight">
          <span className="popup-highlight-icon">🎉</span>
          <span className="popup-highlight-text">期間限定! 全プラン無料体験中</span>
        </div>

        {/* CTA buttons */}
        <div className="popup-actions">
          <button
            className="popup-cta-primary"
            onClick={() => handleNavigate('/login')}
          >
            ログインして無料体験 →
          </button>
          <button
            className="popup-cta-secondary"
            onClick={() => handleNavigate('/survey')}
          >
            まずテストを受ける →
          </button>
        </div>

        {/* Later dismiss */}
        <button className="popup-later" onClick={handleClose}>
          後で
        </button>
      </div>

      <style jsx>{`
        .popup-overlay {
          position: absolute;
          inset: 0;
          z-index: 100;
          background: rgba(0, 0, 0, 0);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          transition: background 0.3s ease;
          border-radius: 0;
        }

        .popup-overlay-visible {
          background: rgba(0, 0, 0, 0.5);
        }

        .popup-overlay-exit {
          background: rgba(0, 0, 0, 0);
        }

        .popup-card {
          position: relative;
          background: white;
          border: 1px solid #E5E7EB;
          border-radius: 24px;
          padding: 40px 32px 32px;
          max-width: 480px;
          width: 100%;
          box-shadow: 0 24px 64px rgba(0, 0, 0, 0.2);
          opacity: 0;
          transform: translateY(60px) scale(0.95);
          transition: opacity 0.4s ease, transform 0.4s ease;
        }

        .popup-card-visible {
          opacity: 1;
          transform: translateY(0) scale(1);
        }

        .popup-card-exit {
          opacity: 0;
          transform: translateY(30px) scale(0.97);
        }

        .popup-close {
          position: absolute;
          top: 16px;
          right: 16px;
          width: 32px;
          height: 32px;
          border: none;
          background: #F3F4F6;
          color: #6B7280;
          border-radius: 50%;
          font-size: 14px;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s ease;
        }

        .popup-close:hover {
          background: #E5E7EB;
          color: #1F2937;
        }

        .popup-header {
          text-align: center;
          margin-bottom: 28px;
        }

        .popup-rocket {
          font-size: 48px;
          display: block;
          margin-bottom: 12px;
          animation: rocketBounce 2s ease-in-out infinite;
        }

        @keyframes rocketBounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-8px); }
        }

        .popup-title {
          font-size: 28px;
          font-weight: 900;
          margin: 0;
          background: linear-gradient(135deg, #667eea, #764ba2, #f093fb);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .popup-features {
          display: flex;
          flex-direction: column;
          gap: 16px;
          margin-bottom: 24px;
        }

        .popup-feature {
          display: flex;
          align-items: center;
          gap: 14px;
          padding: 14px 16px;
          background: #F8FAFC;
          border: 1px solid #E5E7EB;
          border-radius: 14px;
          transition: background 0.2s ease;
        }

        .popup-feature:hover {
          background: #F0F0FF;
        }

        .popup-feature-icon {
          font-size: 28px;
          flex-shrink: 0;
        }

        .popup-feature-text {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .popup-feature-name {
          font-size: 15px;
          font-weight: 700;
          color: #1F2937;
        }

        .popup-feature-desc {
          font-size: 13px;
          color: #6B7280;
        }

        .popup-highlight {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          padding: 14px 20px;
          background: linear-gradient(135deg, #FFFBEB, #FEF3C7);
          border: 1px solid #FCD34D;
          border-radius: 14px;
          margin-bottom: 24px;
        }

        .popup-highlight-icon {
          font-size: 22px;
        }

        .popup-highlight-text {
          font-size: 15px;
          font-weight: 700;
          color: #D97706;
        }

        .popup-actions {
          display: flex;
          flex-direction: column;
          gap: 12px;
          margin-bottom: 16px;
        }

        .popup-cta-primary {
          width: 100%;
          padding: 16px 24px;
          background: linear-gradient(135deg, #667eea, #764ba2);
          color: white;
          border: none;
          border-radius: 14px;
          font-size: 16px;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.3s ease;
          box-shadow: 0 6px 20px rgba(102, 126, 234, 0.35);
        }

        .popup-cta-primary:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 28px rgba(102, 126, 234, 0.5);
        }

        .popup-cta-secondary {
          width: 100%;
          padding: 14px 24px;
          background: transparent;
          color: #667eea;
          border: 1px solid #D1D5DB;
          border-radius: 14px;
          font-size: 15px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .popup-cta-secondary:hover {
          background: #F8FAFC;
          border-color: #667eea;
        }

        .popup-later {
          display: block;
          margin: 0 auto;
          background: none;
          border: none;
          color: #9CA3AF;
          font-size: 13px;
          cursor: pointer;
          padding: 4px 12px;
          transition: color 0.2s ease;
        }

        .popup-later:hover {
          color: #6B7280;
        }

        @media (max-width: 480px) {
          .popup-card {
            padding: 32px 20px 24px;
            border-radius: 20px;
          }

          .popup-title {
            font-size: 24px;
          }

          .popup-rocket {
            font-size: 40px;
          }

          .popup-feature {
            padding: 12px 14px;
          }

          .popup-feature-icon {
            font-size: 24px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .popup-card,
          .popup-overlay,
          .popup-rocket,
          .popup-cta-primary,
          .popup-cta-secondary {
            animation: none !important;
            transition: none !important;
          }

          .popup-card-visible {
            opacity: 1 !important;
            transform: none !important;
          }
        }
      `}</style>
    </div>
  );
}
