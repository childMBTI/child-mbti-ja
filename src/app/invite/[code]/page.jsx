'use client';
import { useParams, useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';

export default function InvitePage() {
  const params = useParams();
  const router = useRouter();
  const code = params.code;
  const [inviteData, setInviteData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (code) {
      validateInvite();
    }
  }, [code]);

  const validateInvite = async () => {
    try {
      const res = await fetch(`/api/invite?code=${code}`);
      if (res.ok) {
        const data = await res.json();
        setInviteData(data);
      } else {
        setError('この招待リンクは無効です。');
      }
    } catch {
      setError('招待リンクの確認に失敗しました。');
    } finally {
      setLoading(false);
    }
  };

  const handleStartTest = () => {
    router.push(`/survey?invite=${code}`);
  };

  const handleGoToSurvey = () => {
    router.push('/survey');
  };

  if (loading) {
    return (
      <div className="page-container">
        <div className="card">
          <div className="spinner"></div>
          <p className="loading-text">招待リンクを確認中...</p>
        </div>
        <style jsx>{`
          .page-container {
            min-height: 100vh;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 20px;
            position: relative;
          }
          .page-container::before {
            content: '';
            position: absolute;
            inset: 0;
            background:
              radial-gradient(circle at 20% 80%, rgba(120, 119, 198, 0.3) 0%, transparent 50%),
              radial-gradient(circle at 80% 20%, rgba(255, 120, 198, 0.3) 0%, transparent 50%),
              radial-gradient(circle at 40% 40%, rgba(120, 219, 226, 0.2) 0%, transparent 50%);
            pointer-events: none;
          }
          .card {
            background: rgba(255, 255, 255, 0.95);
            backdrop-filter: blur(20px);
            border: 1px solid rgba(255, 255, 255, 0.3);
            border-radius: 32px;
            padding: 60px 48px;
            text-align: center;
            max-width: 480px;
            width: 100%;
            position: relative;
            z-index: 10;
            box-shadow:
              0 32px 64px rgba(0, 0, 0, 0.12),
              inset 0 1px 0 rgba(255, 255, 255, 0.4);
          }
          .spinner {
            width: 56px;
            height: 56px;
            border: 4px solid rgba(79, 70, 229, 0.15);
            border-top-color: #4F46E5;
            border-radius: 50%;
            animation: spin 0.8s linear infinite;
            margin: 0 auto 24px;
          }
          @keyframes spin {
            to { transform: rotate(360deg); }
          }
          .loading-text {
            font-size: 18px;
            color: #6B7280;
            font-weight: 500;
          }
        `}</style>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-container">
        <div className="card">
          <div className="error-icon">😢</div>
          <h1 className="error-title">招待リンクが無効です</h1>
          <p className="error-message">{error}</p>
          <p className="error-sub">リンクの有効期限が切れているか、存在しない可能性があります。</p>
          <button className="cta-button secondary" onClick={handleGoToSurvey}>
            通常のテストを始める
          </button>
        </div>
        <style jsx>{`
          .page-container {
            min-height: 100vh;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 20px;
            position: relative;
          }
          .page-container::before {
            content: '';
            position: absolute;
            inset: 0;
            background:
              radial-gradient(circle at 20% 80%, rgba(120, 119, 198, 0.3) 0%, transparent 50%),
              radial-gradient(circle at 80% 20%, rgba(255, 120, 198, 0.3) 0%, transparent 50%),
              radial-gradient(circle at 40% 40%, rgba(120, 219, 226, 0.2) 0%, transparent 50%);
            pointer-events: none;
          }
          .card {
            background: rgba(255, 255, 255, 0.95);
            backdrop-filter: blur(20px);
            border: 1px solid rgba(255, 255, 255, 0.3);
            border-radius: 32px;
            padding: 60px 48px;
            text-align: center;
            max-width: 480px;
            width: 100%;
            position: relative;
            z-index: 10;
            box-shadow:
              0 32px 64px rgba(0, 0, 0, 0.12),
              inset 0 1px 0 rgba(255, 255, 255, 0.4);
          }
          .error-icon {
            font-size: 72px;
            margin-bottom: 24px;
            line-height: 1;
          }
          .error-title {
            font-size: 26px;
            font-weight: 800;
            color: #1F2937;
            margin-bottom: 16px;
          }
          .error-message {
            font-size: 18px;
            color: #EF4444;
            font-weight: 600;
            margin-bottom: 12px;
          }
          .error-sub {
            font-size: 15px;
            color: #6B7280;
            margin-bottom: 36px;
            line-height: 1.6;
          }
          .cta-button {
            display: inline-block;
            padding: 18px 40px;
            border-radius: 20px;
            font-size: 18px;
            font-weight: 700;
            cursor: pointer;
            border: none;
            transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
            width: 100%;
          }
          .cta-button.secondary {
            background: linear-gradient(135deg, #4F46E5, #7C3AED);
            color: white;
            box-shadow: 0 8px 25px rgba(79, 70, 229, 0.4);
          }
          .cta-button.secondary:hover {
            background: linear-gradient(135deg, #4338CA, #6D28D9);
            transform: translateY(-3px);
            box-shadow: 0 14px 35px rgba(79, 70, 229, 0.45);
          }
        `}</style>
      </div>
    );
  }

  const childName = inviteData?.childName || inviteData?.name || 'お友達';
  const childAvatar = inviteData?.avatar || '🌟';

  return (
    <div className="page-container">
      <div className="card">
        <div className="party-icon">🎉</div>

        <div className="avatar-wrapper">
          <span className="avatar-emoji">{childAvatar}</span>
        </div>

        <h1 className="invite-title">
          {childName}ちゃんからの招待です！
        </h1>

        <p className="invite-subtitle">
          MBTIの性格タイプを調べて、<br />
          <strong>{childName}ちゃん</strong>との相性を見てみよう！
        </p>

        <div className="invite-info-box">
          <p className="invite-info-text">
            あなたの性格タイプを知ることで、<br />
            {childName}ちゃんともっと仲良くなれるよ！
          </p>
        </div>

        <button className="cta-button primary" onClick={handleStartTest}>
          🚀 MBTIテストを始める
        </button>

        <p className="footer-text">
          テストは約5分で完了します。<br />
          24の質問に答えるだけ！
        </p>
      </div>

      <style jsx>{`
        .page-container {
          min-height: 100vh;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          position: relative;
        }

        .page-container::before {
          content: '';
          position: absolute;
          inset: 0;
          background:
            radial-gradient(circle at 20% 80%, rgba(120, 119, 198, 0.3) 0%, transparent 50%),
            radial-gradient(circle at 80% 20%, rgba(255, 120, 198, 0.3) 0%, transparent 50%),
            radial-gradient(circle at 40% 40%, rgba(120, 219, 226, 0.2) 0%, transparent 50%);
          pointer-events: none;
        }

        .card {
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.3);
          border-radius: 32px;
          padding: 60px 48px;
          text-align: center;
          max-width: 520px;
          width: 100%;
          position: relative;
          z-index: 10;
          box-shadow:
            0 32px 64px rgba(0, 0, 0, 0.12),
            inset 0 1px 0 rgba(255, 255, 255, 0.4);
          overflow: hidden;
        }

        .card::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 1px;
          background: linear-gradient(90deg, transparent, rgba(79, 70, 229, 0.5), transparent);
        }

        .party-icon {
          font-size: 80px;
          line-height: 1;
          margin-bottom: 20px;
          animation: bounce 1.5s ease-in-out infinite;
        }

        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }

        .avatar-wrapper {
          width: 88px;
          height: 88px;
          background: linear-gradient(135deg, #4F46E5, #7C3AED);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 24px;
          box-shadow:
            0 12px 30px rgba(79, 70, 229, 0.35),
            inset 0 1px 0 rgba(255, 255, 255, 0.2);
        }

        .avatar-emoji {
          font-size: 44px;
          line-height: 1;
        }

        .invite-title {
          font-size: 28px;
          font-weight: 800;
          background: linear-gradient(135deg, #1F2937, #4F46E5);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          margin-bottom: 16px;
          line-height: 1.3;
        }

        .invite-subtitle {
          font-size: 18px;
          color: #374151;
          line-height: 1.7;
          margin-bottom: 28px;
          font-weight: 500;
        }

        .invite-subtitle strong {
          color: #4F46E5;
          font-weight: 700;
        }

        .invite-info-box {
          background: rgba(79, 70, 229, 0.06);
          border: 1px solid rgba(79, 70, 229, 0.15);
          border-radius: 16px;
          padding: 20px 24px;
          margin-bottom: 32px;
        }

        .invite-info-text {
          font-size: 15px;
          color: #4B5563;
          line-height: 1.7;
          margin: 0;
          font-weight: 500;
        }

        .cta-button {
          display: block;
          width: 100%;
          padding: 20px 40px;
          border-radius: 20px;
          font-size: 20px;
          font-weight: 700;
          cursor: pointer;
          border: none;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          position: relative;
          overflow: hidden;
          margin-bottom: 24px;
        }

        .cta-button.primary {
          background: linear-gradient(135deg, #4F46E5, #7C3AED);
          color: white;
          box-shadow:
            0 10px 30px rgba(79, 70, 229, 0.4),
            inset 0 1px 0 rgba(255, 255, 255, 0.2);
        }

        .cta-button.primary::before {
          content: '';
          position: absolute;
          inset: 0;
          background: linear-gradient(135deg, rgba(255, 255, 255, 0.15), transparent);
          opacity: 0;
          transition: opacity 0.3s ease;
        }

        .cta-button.primary:hover {
          background: linear-gradient(135deg, #4338CA, #6D28D9);
          transform: translateY(-4px);
          box-shadow:
            0 18px 45px rgba(79, 70, 229, 0.45),
            0 0 0 1px rgba(255, 255, 255, 0.1);
        }

        .cta-button.primary:hover::before {
          opacity: 1;
        }

        .cta-button.primary:active {
          transform: translateY(-1px);
        }

        .footer-text {
          font-size: 14px;
          color: #9CA3AF;
          line-height: 1.7;
          margin: 0;
        }

        @media (max-width: 480px) {
          .card {
            padding: 44px 28px;
          }
          .party-icon {
            font-size: 64px;
          }
          .invite-title {
            font-size: 22px;
          }
          .invite-subtitle {
            font-size: 16px;
          }
          .cta-button {
            font-size: 18px;
            padding: 18px 32px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .party-icon {
            animation: none;
          }
          .cta-button {
            transition: none;
          }
        }
      `}</style>
    </div>
  );
}
