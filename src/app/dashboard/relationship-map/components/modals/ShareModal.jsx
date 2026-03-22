export default function ShareModal({
  show, onClose, selectedChild,
  inviteUrl, inviteCopied, onCopyInvite, onLineShare,
}) {
  if (!show) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content modal-sm" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>✕</button>
        <h3 className="modal-title">📤 共有</h3>
        <label className="form-label">招待URL</label>
        <div className="invite-url-box">
          <input className="invite-url-input" readOnly value={inviteUrl} />
          <button className="btn-copy" onClick={onCopyInvite}>
            {inviteCopied ? '✓ コピー済み' : 'コピー'}
          </button>
        </div>
        <button className="btn-line-share" onClick={onLineShare}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="white">
            <path d="M19.365 9.863c.349 0 .63.285.63.631 0 .345-.281.63-.63.63H17.61v1.125h1.755c.349 0 .63.283.63.63 0 .344-.281.629-.63.629h-2.386c-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63h2.386c.346 0 .627.285.627.63 0 .349-.281.63-.63.63H17.61v1.125h1.755zm-3.855 3.016c0 .27-.174.51-.432.596-.064.021-.133.031-.199.031-.211 0-.391-.09-.51-.25l-2.443-3.317v2.94c0 .344-.279.629-.631.629-.346 0-.626-.285-.626-.629V8.108c0-.27.173-.51.43-.595.06-.023.136-.033.194-.033.195 0 .375.104.495.254l2.462 3.33V8.108c0-.345.282-.63.63-.63.345 0 .63.285.63.63v4.771zm-5.741 0c0 .344-.282.629-.631.629-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63.346 0 .628.285.628.63v4.771zm-2.466.629H4.917c-.345 0-.63-.285-.63-.629V8.108c0-.345.285-.63.63-.63.348 0 .63.285.63.63v4.141h1.756c.348 0 .629.283.629.63 0 .344-.282.629-.629.629M24 10.314C24 4.943 18.615.572 12 .572S0 4.943 0 10.314c0 4.811 4.27 8.842 10.035 9.608.391.082.923.258 1.058.59.12.301.079.766.038 1.08l-.164 1.02c-.045.301-.24 1.186 1.049.645 1.291-.539 6.916-4.078 9.436-6.975C23.176 14.393 24 12.458 24 10.314" />
          </svg>
          LINEで共有
        </button>
        <p className="invite-message">
          {`${selectedChild?.name || ''}ちゃんと一緒にMBTI性格タイプを調べてみよう！`}
        </p>
      </div>
      <style jsx>{`
        .modal-overlay {
          position: fixed; inset: 0; z-index: 200;
          background: rgba(0, 0, 0, 0.6);
          display: flex; align-items: center; justify-content: center;
          animation: fadeIn 0.15s ease; padding: 20px;
        }
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        .modal-content {
          width: 100%; max-width: 400px;
          background: rgba(30, 25, 60, 0.97);
          backdrop-filter: blur(24px);
          border: 1px solid rgba(255, 255, 255, 0.12);
          border-radius: 24px; padding: 32px 28px;
          position: relative;
          animation: scaleIn 0.25s ease;
        }
        @keyframes scaleIn { from { transform: scale(0.95); opacity: 0; } to { transform: scale(1); opacity: 1; } }
        .modal-close {
          position: absolute; top: 16px; right: 16px;
          background: rgba(255, 255, 255, 0.08); border: none;
          color: rgba(255, 255, 255, 0.6); width: 32px; height: 32px;
          border-radius: 50%; font-size: 14px; cursor: pointer;
          display: flex; align-items: center; justify-content: center;
        }
        .modal-close:hover { background: rgba(255, 255, 255, 0.15); color: white; }
        .modal-title { font-size: 20px; font-weight: 700; color: white; margin: 0 0 20px; }
        .form-label { display: block; font-size: 13px; font-weight: 600; color: rgba(255, 255, 255, 0.6); margin: 0 0 6px; }
        .invite-url-box { display: flex; gap: 8px; }
        .invite-url-input {
          flex: 1; padding: 10px 14px;
          background: rgba(255, 255, 255, 0.06);
          border: 1px solid rgba(255, 255, 255, 0.12);
          border-radius: 10px; color: rgba(255, 255, 255, 0.8);
          font-size: 12px; outline: none;
        }
        .btn-copy {
          padding: 10px 16px;
          background: rgba(255, 255, 255, 0.1);
          border: 1px solid rgba(255, 255, 255, 0.2);
          border-radius: 10px; color: white; font-size: 13px; font-weight: 600;
          cursor: pointer; white-space: nowrap;
        }
        .btn-copy:hover { background: rgba(255, 255, 255, 0.18); }
        .btn-line-share {
          display: flex; align-items: center; justify-content: center; gap: 8px;
          width: 100%; padding: 12px;
          background: #06c755; color: white; border: none; border-radius: 12px;
          font-size: 14px; font-weight: 700; cursor: pointer;
          margin-top: 12px; transition: all 0.2s ease;
        }
        .btn-line-share:hover { background: #05b04c; }
        .invite-message { font-size: 12px; color: rgba(255, 255, 255, 0.4); text-align: center; margin-top: 12px; }
      `}</style>
    </div>
  );
}
