'use client';

export default function TopNav({ router, signOut, signingOut, setSigningOut }) {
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

  return (
    <header className="top-nav">
      <button onClick={() => router.push('/')} className="nav-logo-btn" aria-label="ホームへ戻る">
        <span className="logo-icon">🌟</span>
        <span className="logo-text">こどもMBTI</span>
      </button>
      <nav className="nav-actions">
        <button onClick={() => router.push('/dashboard')} className="btn-outline-white">
          ダッシュボード
        </button>
        <button onClick={handleSignOut} disabled={signingOut} className="btn-signout">
          {signingOut ? <span className="signout-spinner"></span> : 'ログアウト'}
        </button>
      </nav>
      <style jsx>{`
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
        .nav-logo-btn:hover { background: rgba(255, 255, 255, 0.08); }
        .logo-icon { font-size: 24px; }
        .logo-text { font-size: 18px; font-weight: 700; color: white; letter-spacing: -0.02em; }
        .nav-actions { display: flex; align-items: center; gap: 12px; }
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
        .btn-signout:disabled { opacity: 0.6; cursor: not-allowed; }
        .signout-spinner {
          display: inline-block;
          width: 16px; height: 16px;
          border: 2px solid rgba(255, 255, 255, 0.3);
          border-top: 2px solid white;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }
        @keyframes spin { to { transform: rotate(360deg); } }
        @media (max-width: 768px) {
          .top-nav { padding: 16px 20px; }
          .btn-outline-white { padding: 8px 14px; font-size: 13px; }
          .btn-signout { padding: 8px 14px; font-size: 13px; min-width: 72px; }
        }
      `}</style>
    </header>
  );
}
