'use client';

import { childMbtiTypesJa } from '../../utils/constants';

export default function ChildSelector({ children, selectedChildId, setSelectedChildId, selectedChild, onAddChild }) {
  return (
    <section className="child-selector-section">
      <div className="selector-left">
        {children.length > 0 ? (
          <div className="selector-group">
            <select
              className="child-select"
              value={selectedChildId || ''}
              onChange={(e) => setSelectedChildId(e.target.value)}
            >
              {children.map(c => (
                <option key={c.id} value={c.id}>{c.avatar || '🧒'} {c.name}</option>
              ))}
            </select>
            {selectedChild && (
              <div className="selected-child-info">
                <span className="child-avatar-big">{selectedChild.avatar || '🧒'}</span>
                <div className="child-meta">
                  <h2 className="child-name">{selectedChild.name}</h2>
                  <span
                    className="mbti-badge"
                    style={{ background: childMbtiTypesJa[selectedChild.mbtiType]?.color || '#667eea' }}
                  >
                    {selectedChild.mbtiType} {childMbtiTypesJa[selectedChild.mbtiType]?.emoji || ''}
                  </span>
                </div>
              </div>
            )}
          </div>
        ) : null}
      </div>
      <button className="btn-add-child" onClick={onAddChild}>
        + お子さまを追加
      </button>
      <style jsx>{`
        .child-selector-section {
          display: flex; align-items: center; justify-content: space-between;
          gap: 16px; padding: 24px 28px;
          background: rgba(255, 255, 255, 0.06);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 20px;
          animation: slideDown 0.5s ease forwards;
          flex-wrap: wrap;
        }
        @keyframes slideDown {
          from { opacity: 0; transform: translateY(-16px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .selector-left { display: flex; align-items: center; gap: 16px; flex: 1; min-width: 0; }
        .selector-group { display: flex; align-items: center; gap: 16px; flex: 1; min-width: 0; }
        .child-select {
          background: rgba(255, 255, 255, 0.1);
          border: 1px solid rgba(255, 255, 255, 0.2);
          color: white; padding: 10px 16px; border-radius: 12px;
          font-size: 14px; font-weight: 600; cursor: pointer; outline: none; min-width: 160px;
        }
        .child-select option { background: #302b63; color: white; }
        .selected-child-info { display: flex; align-items: center; gap: 12px; }
        .child-avatar-big { font-size: 36px; line-height: 1; }
        .child-meta { display: flex; flex-direction: column; gap: 4px; }
        .child-name { font-size: 18px; font-weight: 700; color: white; margin: 0; letter-spacing: -0.01em; }
        .mbti-badge {
          display: inline-block; padding: 3px 10px; border-radius: 8px;
          font-size: 12px; font-weight: 700; color: white; letter-spacing: 0.04em; width: fit-content;
        }
        .btn-add-child {
          background: linear-gradient(135deg, #667eea, #764ba2);
          color: white; border: none; padding: 10px 20px; border-radius: 12px;
          font-size: 14px; font-weight: 700; cursor: pointer; white-space: nowrap;
          transition: all 0.2s ease; box-shadow: 0 4px 16px rgba(102, 126, 234, 0.35);
        }
        .btn-add-child:hover { transform: translateY(-2px); box-shadow: 0 8px 24px rgba(102, 126, 234, 0.5); }
        @media (max-width: 768px) {
          .child-selector-section { padding: 18px 20px; }
          .selected-child-info { display: none; }
          .child-select { min-width: 120px; font-size: 13px; }
          .btn-add-child { padding: 9px 16px; font-size: 13px; }
        }
      `}</style>
    </section>
  );
}
