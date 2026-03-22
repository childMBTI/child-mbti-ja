import { compatColors, compatLabels } from '../../utils/constants';

export default function CompatibilityGauge({ score, level }) {
  const color = compatColors[level] || compatColors.unknown;
  const circumference = 2 * Math.PI * 58; // r=58
  const dashArray = `${(score / 100) * circumference} ${circumference}`;

  return (
    <div className="gauge-wrap">
      <svg width="140" height="140" viewBox="0 0 140 140">
        <circle cx="70" cy="70" r="58" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="10" />
        <circle
          cx="70" cy="70" r="58"
          fill="none" stroke={color} strokeWidth="10" strokeLinecap="round"
          strokeDasharray={dashArray}
          transform="rotate(-90 70 70)"
          style={{ transition: 'stroke-dasharray 0.8s ease' }}
        />
        <text x="70" y="62" textAnchor="middle" dominantBaseline="central" fontSize="28" fontWeight="800" fill="white">
          {score}
        </text>
        <text x="70" y="85" textAnchor="middle" dominantBaseline="central" fontSize="10" fill="rgba(255,255,255,0.6)">
          {compatLabels[level] || ''}
        </text>
      </svg>
      <style jsx>{`
        .gauge-wrap { display: flex; justify-content: center; padding: 8px 0; }
      `}</style>
    </div>
  );
}
