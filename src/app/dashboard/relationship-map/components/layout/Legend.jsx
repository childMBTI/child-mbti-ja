import { compatColors, compatLabels } from '../../utils/constants';

export default function Legend() {
  return (
    <div className="legend-row">
      {Object.entries(compatLabels).filter(([k]) => k !== 'unknown').map(([key, label]) => (
        <div key={key} className="legend-item">
          <span className="legend-dot" style={{ background: compatColors[key] }}></span>
          <span className="legend-label">{label}</span>
        </div>
      ))}
      <style jsx>{`
        .legend-row { display: flex; justify-content: center; gap: 20px; margin-top: 16px; flex-wrap: wrap; }
        .legend-item { display: flex; align-items: center; gap: 6px; }
        .legend-dot { width: 10px; height: 10px; border-radius: 50%; flex-shrink: 0; }
        .legend-label { font-size: 12px; color: rgba(255, 255, 255, 0.55); font-weight: 500; }
      `}</style>
    </div>
  );
}
