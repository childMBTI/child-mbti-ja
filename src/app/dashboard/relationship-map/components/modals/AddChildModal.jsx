import { MBTI_TYPES, avatarOptions, childMbtiTypesJa } from '../../utils/constants';

export default function AddChildModal({
  show, onClose,
  name, setName, type, setType, year, setYear, avatar, setAvatar,
  saving, onSave,
}) {
  if (!show) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>✕</button>
        <h3 className="modal-title">👶 お子さまを追加</h3>

        <label className="form-label">お名前</label>
        <input className="form-input" type="text" placeholder="お子さまのお名前" value={name} onChange={(e) => setName(e.target.value)} />

        <label className="form-label">アバター</label>
        <div className="avatar-grid">
          {avatarOptions.map((av) => (
            <button key={av} className={`avatar-option ${avatar === av ? 'avatar-selected' : ''}`} onClick={() => setAvatar(av)}>
              {av}
            </button>
          ))}
        </div>

        <label className="form-label">生まれ年</label>
        <select className="form-select" value={year} onChange={(e) => setYear(e.target.value)}>
          {Array.from({ length: 15 }, (_, i) => 2010 + i).map(y => (
            <option key={y} value={y}>{y}年</option>
          ))}
        </select>

        <label className="form-label">MBTIタイプ</label>
        <div className="mbti-grid">
          {MBTI_TYPES.map(t => (
            <button
              key={t}
              className={`mbti-option ${type === t ? 'mbti-selected' : ''}`}
              style={type === t ? { borderColor: childMbtiTypesJa[t]?.color, background: `${childMbtiTypesJa[t]?.color}22` } : {}}
              onClick={() => setType(t)}
            >
              <span className="mbti-opt-emoji">{childMbtiTypesJa[t]?.emoji}</span>
              <span className="mbti-opt-type">{t}</span>
            </button>
          ))}
        </div>

        <p className="form-hint">
          まだMBTI結果がない場合は <a href="/survey" className="form-link">テストを受ける</a>
        </p>

        <div className="modal-actions">
          <button className="btn-cancel" onClick={onClose}>キャンセル</button>
          <button className="btn-save" disabled={!name.trim() || !type || saving} onClick={onSave}>
            {saving ? <span className="spinner"></span> : '保存'}
          </button>
        </div>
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
          width: 100%; max-width: 460px;
          background: rgba(30, 25, 60, 0.97);
          backdrop-filter: blur(24px);
          border: 1px solid rgba(255, 255, 255, 0.12);
          border-radius: 24px;
          padding: 32px 28px;
          max-height: 90vh; overflow-y: auto;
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
        .modal-title { font-size: 20px; font-weight: 700; color: white; margin: 0 0 24px; }
        .form-label { display: block; font-size: 13px; font-weight: 600; color: rgba(255, 255, 255, 0.6); margin: 16px 0 6px; }
        .form-input, .form-select {
          width: 100%; padding: 12px 16px;
          background: rgba(255, 255, 255, 0.08);
          border: 1px solid rgba(255, 255, 255, 0.15);
          border-radius: 12px; color: white; font-size: 15px; outline: none;
          transition: border-color 0.2s ease; box-sizing: border-box;
        }
        .form-input:focus, .form-select:focus { border-color: rgba(102, 126, 234, 0.6); }
        .form-input::placeholder { color: rgba(255, 255, 255, 0.3); }
        .form-select option { background: #302b63; color: white; }
        .avatar-grid { display: flex; gap: 8px; flex-wrap: wrap; }
        .avatar-option {
          width: 44px; height: 44px; border-radius: 12px;
          background: rgba(255, 255, 255, 0.06);
          border: 2px solid rgba(255, 255, 255, 0.1);
          font-size: 24px; cursor: pointer;
          display: flex; align-items: center; justify-content: center;
          transition: all 0.2s ease;
        }
        .avatar-option:hover { border-color: rgba(255, 255, 255, 0.3); }
        .avatar-selected { border-color: #667eea; background: rgba(102, 126, 234, 0.15); }
        .mbti-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; }
        .mbti-option {
          display: flex; flex-direction: column; align-items: center; gap: 2px;
          padding: 8px 4px; border-radius: 10px;
          background: rgba(255, 255, 255, 0.04);
          border: 1.5px solid rgba(255, 255, 255, 0.1);
          cursor: pointer; transition: all 0.2s ease;
        }
        .mbti-option:hover { border-color: rgba(255, 255, 255, 0.25); background: rgba(255, 255, 255, 0.08); }
        .mbti-selected { border-width: 2px; }
        .mbti-opt-emoji { font-size: 16px; }
        .mbti-opt-type { font-size: 11px; font-weight: 700; color: rgba(255, 255, 255, 0.8); }
        .form-hint { font-size: 12px; color: rgba(255, 255, 255, 0.4); margin: 12px 0 0; }
        .form-link { color: #667eea; text-decoration: none; font-weight: 600; }
        .form-link:hover { text-decoration: underline; }
        .modal-actions { display: flex; gap: 12px; margin-top: 24px; }
        .btn-cancel {
          flex: 1; padding: 13px 20px;
          background: rgba(255, 255, 255, 0.06);
          border: 1px solid rgba(255, 255, 255, 0.15);
          color: rgba(255, 255, 255, 0.7); border-radius: 12px;
          font-size: 14px; font-weight: 600; cursor: pointer;
          transition: all 0.2s ease;
        }
        .btn-cancel:hover { background: rgba(255, 255, 255, 0.1); }
        .btn-save {
          flex: 1; padding: 13px 20px;
          background: linear-gradient(135deg, #667eea, #764ba2);
          color: white; border: none; border-radius: 12px;
          font-size: 14px; font-weight: 700; cursor: pointer;
          transition: all 0.2s ease;
          display: flex; align-items: center; justify-content: center;
          box-shadow: 0 4px 16px rgba(102, 126, 234, 0.35);
        }
        .btn-save:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 8px 24px rgba(102, 126, 234, 0.5); }
        .btn-save:disabled { opacity: 0.5; cursor: not-allowed; }
        .spinner {
          display: inline-block; width: 16px; height: 16px;
          border: 2px solid rgba(255, 255, 255, 0.3);
          border-top: 2px solid white; border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }
        @keyframes spin { to { transform: rotate(360deg); } }
        @media (max-width: 480px) {
          .mbti-grid { grid-template-columns: repeat(4, 1fr); gap: 4px; }
          .modal-content { padding: 24px 20px; }
        }
      `}</style>
    </div>
  );
}
