export default function EmptyState({ onAddChild }) {
  return (
    <section className="empty-hero">
      <div className="empty-illustration">
        <span className="empty-emoji">🌱</span>
      </div>
      <h2 className="empty-title">お子さまのMBTIプロフィールを作成しましょう！</h2>
      <p className="empty-desc">
        お子さまのMBTIタイプを登録して、<br />
        周りの人との相性を確認しましょう。
      </p>
      <button className="btn-primary" onClick={onAddChild}>
        <span>🚀</span>
        プロフィールを作成
      </button>
      <style jsx>{`
        .empty-hero {
          display: flex; flex-direction: column; align-items: center; gap: 16px;
          text-align: center; padding: 80px 28px;
          background: rgba(255, 255, 255, 0.06);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 24px;
          animation: slideDown 0.5s ease 0.1s both;
        }
        @keyframes slideDown {
          from { opacity: 0; transform: translateY(-16px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .empty-illustration {
          width: 100px; height: 100px;
          background: rgba(255, 255, 255, 0.06);
          border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
        }
        .empty-emoji { font-size: 44px; }
        .empty-title { font-size: 20px; font-weight: 700; color: rgba(255, 255, 255, 0.9); margin: 0; }
        .empty-desc { font-size: 14px; color: rgba(255, 255, 255, 0.5); margin: 0; line-height: 1.7; }
        .btn-primary {
          display: inline-flex; align-items: center; gap: 10px;
          background: linear-gradient(135deg, #667eea, #764ba2);
          color: white; border: none; padding: 14px 28px; border-radius: 14px;
          font-size: 16px; font-weight: 700; cursor: pointer; margin-top: 8px;
          transition: all 0.25s ease; box-shadow: 0 8px 24px rgba(102, 126, 234, 0.35);
        }
        .btn-primary:hover { transform: translateY(-3px); box-shadow: 0 12px 32px rgba(102, 126, 234, 0.5); }
      `}</style>
    </section>
  );
}
