export default function BottomNav({ router }) {
  return (
    <div className="bottom-nav">
      <button onClick={() => router.push('/dashboard')} className="bottom-link">
        ← ダッシュボードへ戻る
      </button>
      <button onClick={() => router.push('/survey')} className="bottom-link bottom-link-accent">
        新しいテストを受ける →
      </button>
      <style jsx>{`
        .bottom-nav {
          display: flex; justify-content: space-between; align-items: center;
          padding: 20px 0; margin-top: 8px;
        }
        .bottom-link {
          background: none; border: none; color: rgba(255, 255, 255, 0.5);
          font-size: 13px; font-weight: 500; cursor: pointer;
          padding: 8px 4px; transition: color 0.2s ease;
        }
        .bottom-link:hover { color: rgba(255, 255, 255, 0.8); }
        .bottom-link-accent { color: rgba(102, 126, 234, 0.8); }
        .bottom-link-accent:hover { color: #667eea; }
      `}</style>
    </div>
  );
}
