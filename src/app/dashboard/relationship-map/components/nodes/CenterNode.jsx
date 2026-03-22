import { memo } from 'react';
import { Handle, Position } from '@xyflow/react';

function CenterNodeComponent({ data }) {
  const { name, avatar, mbtiType, color, emoji } = data;

  return (
    <div className="center-node-wrapper">
      <div className="center-glow" style={{ background: `radial-gradient(circle, ${color}55, transparent)` }} />
      <div className="center-circle" style={{ background: color, boxShadow: `0 0 30px ${color}66` }}>
        <span className="center-avatar">{avatar}</span>
        <span className="center-name">{name}</span>
        <span className="center-type">{mbtiType} {emoji}</span>
      </div>
      <Handle type="source" position={Position.Top} style={{ opacity: 0 }} />
      <Handle type="source" position={Position.Right} id="right" style={{ opacity: 0 }} />
      <Handle type="source" position={Position.Bottom} id="bottom" style={{ opacity: 0 }} />
      <Handle type="source" position={Position.Left} id="left" style={{ opacity: 0 }} />
      <style jsx>{`
        .center-node-wrapper {
          position: relative;
          width: 120px;
          height: 120px;
          display: flex;
          align-items: center;
          justify-content: center;
          animation: floatCenter 4s ease-in-out infinite;
        }
        .center-glow {
          position: absolute;
          width: 160px;
          height: 160px;
          border-radius: 50%;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          animation: pulseGlow 3s ease-in-out infinite;
        }
        .center-circle {
          width: 120px;
          height: 120px;
          border-radius: 50%;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 2px;
          border: 2.5px solid rgba(255, 255, 255, 0.35);
          position: relative;
          z-index: 1;
          cursor: default;
        }
        .center-avatar {
          font-size: 32px;
          line-height: 1;
        }
        .center-name {
          font-size: 12px;
          font-weight: 700;
          color: rgba(255, 255, 255, 0.95);
          max-width: 90px;
          text-align: center;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .center-type {
          font-size: 10px;
          font-weight: 600;
          color: rgba(255, 255, 255, 0.75);
        }
        @keyframes floatCenter {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-5px); }
        }
        @keyframes pulseGlow {
          0%, 100% { transform: translate(-50%, -50%) scale(1); opacity: 0.5; }
          50% { transform: translate(-50%, -50%) scale(1.15); opacity: 0.8; }
        }
      `}</style>
    </div>
  );
}

const CenterNode = memo(CenterNodeComponent);
export default CenterNode;
