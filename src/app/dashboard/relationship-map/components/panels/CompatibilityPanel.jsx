import { childMbtiTypesJa, compatColors, relationEmojis } from '../../utils/constants';
import { getCompatibilityDetails } from '../../utils/compatibility';
import CompatibilityGauge from './CompatibilityGauge';

export default function CompatibilityPanel({ selectedChild, selectedConnection, onClose, onDelete, router }) {
  const details = selectedChild.mbtiType && selectedConnection.mbtiType
    ? getCompatibilityDetails(selectedChild.mbtiType, selectedConnection.mbtiType)
    : { level: 'unknown', score: 0, summary: '相性情報がまだありません。', strengths: [], cautions: [] };

  return (
    <div className="compat-overlay" onClick={onClose}>
      <div className="compat-panel" onClick={(e) => e.stopPropagation()}>
        <button className="compat-close" onClick={onClose}>✕</button>

        {/* Header */}
        <div className="compat-header">
          <div className="compat-pair">
            <div className="compat-person">
              <span className="compat-avatar">{selectedChild.avatar || '🧒'}</span>
              <span className="compat-pname">{selectedChild.name}</span>
              <span className="compat-ptype" style={{ color: childMbtiTypesJa[selectedChild.mbtiType]?.color }}>
                {selectedChild.mbtiType}
              </span>
            </div>
            <span className="compat-arrow">↔</span>
            <div className="compat-person">
              <span className="compat-avatar">{relationEmojis[selectedConnection.relation] || '👤'}</span>
              <span className="compat-pname">{selectedConnection.name}</span>
              <span className="compat-ptype" style={{ color: childMbtiTypesJa[selectedConnection.mbtiType]?.color }}>
                {selectedConnection.mbtiType || '???'}
              </span>
            </div>
          </div>
        </div>

        {/* Gauge */}
        <CompatibilityGauge score={details.score} level={details.level} />

        {/* Summary */}
        <p className="compat-summary">{details.summary}</p>

        {/* Strengths */}
        <div className="compat-list-section">
          <h4 className="compat-list-title">✨ 強み・良い点</h4>
          <ul className="compat-list">
            {details.strengths.map((s, i) => (
              <li key={i} className="compat-list-item">
                <span className="compat-bullet" style={{ background: '#10b981' }}></span>
                {s}
              </li>
            ))}
          </ul>
        </div>

        {/* Cautions */}
        <div className="compat-list-section">
          <h4 className="compat-list-title">⚠️ 注意点</h4>
          <ul className="compat-list">
            {details.cautions.map((c, i) => (
              <li key={i} className="compat-list-item">
                <span className="compat-bullet" style={{ background: '#f59e0b' }}></span>
                {c}
              </li>
            ))}
          </ul>
        </div>

        {/* CTA */}
        <button
          className="btn-purchase"
          onClick={() => router.push(`/pricing?type=${selectedChild.mbtiType}&target=${selectedConnection.mbtiType}`)}
        >
          詳細レポートを購入 ¥980
        </button>

        {/* Delete */}
        <button className="btn-delete-conn" onClick={() => onDelete(selectedConnection.id)}>
          この関係を削除
        </button>
      </div>
      <style jsx>{`
        .compat-overlay {
          position: fixed; inset: 0; z-index: 100;
          background: rgba(0, 0, 0, 0.6);
          display: flex; align-items: flex-end; justify-content: center;
          animation: fadeIn 0.2s ease;
        }
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        .compat-panel {
          width: 100%; max-width: 500px;
          background: rgba(30, 25, 60, 0.95);
          backdrop-filter: blur(24px);
          border: 1px solid rgba(255, 255, 255, 0.12);
          border-radius: 24px 24px 0 0;
          padding: 28px 24px 40px;
          max-height: 85vh; overflow-y: auto;
          animation: slideUp 0.35s ease;
          position: relative;
        }
        @keyframes slideUp { from { transform: translateY(100%); } to { transform: translateY(0); } }
        .compat-close {
          position: absolute; top: 16px; right: 16px;
          background: rgba(255, 255, 255, 0.08); border: none;
          color: rgba(255, 255, 255, 0.6); width: 32px; height: 32px;
          border-radius: 50%; font-size: 14px; cursor: pointer;
          display: flex; align-items: center; justify-content: center;
          transition: all 0.2s ease;
        }
        .compat-close:hover { background: rgba(255, 255, 255, 0.15); color: white; }
        .compat-header { margin-bottom: 8px; }
        .compat-pair { display: flex; align-items: center; justify-content: center; gap: 20px; }
        .compat-person { display: flex; flex-direction: column; align-items: center; gap: 4px; }
        .compat-avatar { font-size: 32px; line-height: 1; }
        .compat-pname { font-size: 13px; font-weight: 700; color: rgba(255, 255, 255, 0.9); }
        .compat-ptype { font-size: 12px; font-weight: 700; }
        .compat-arrow { font-size: 24px; color: rgba(255, 255, 255, 0.4); }
        .compat-summary {
          font-size: 14px; color: rgba(255, 255, 255, 0.7);
          text-align: center; line-height: 1.7; margin: 12px 0 20px; padding: 0 8px;
        }
        .compat-list-section { margin-bottom: 16px; }
        .compat-list-title { font-size: 14px; font-weight: 700; color: rgba(255, 255, 255, 0.8); margin: 0 0 8px; }
        .compat-list { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 8px; }
        .compat-list-item {
          display: flex; align-items: center; gap: 10px;
          font-size: 13px; color: rgba(255, 255, 255, 0.7); line-height: 1.5;
        }
        .compat-bullet { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
        .btn-purchase {
          display: block; width: 100%; text-align: center;
          padding: 14px 20px; margin-top: 20px;
          background: linear-gradient(135deg, #667eea, #764ba2);
          color: white; border: none; border-radius: 14px;
          font-size: 15px; font-weight: 700; cursor: pointer;
          transition: all 0.25s ease;
          box-shadow: 0 8px 24px rgba(102, 126, 234, 0.35);
        }
        .btn-purchase:hover { transform: translateY(-2px); box-shadow: 0 12px 32px rgba(102, 126, 234, 0.5); }
        .btn-delete-conn {
          display: block; width: 100%; text-align: center;
          padding: 12px; margin-top: 12px;
          background: none; color: rgba(239, 68, 68, 0.7);
          border: 1px solid rgba(239, 68, 68, 0.25); border-radius: 12px;
          font-size: 13px; font-weight: 600; cursor: pointer;
          transition: all 0.2s ease;
        }
        .btn-delete-conn:hover { color: #ef4444; border-color: rgba(239, 68, 68, 0.5); background: rgba(239, 68, 68, 0.08); }
        @media (max-width: 768px) {
          .compat-panel { padding: 24px 20px 36px; }
        }
      `}</style>
    </div>
  );
}
