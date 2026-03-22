import { memo } from 'react';
import { Handle, Position } from '@xyflow/react';

function RelationNodeComponent({ data }) {
  const { name, relation, mbtiType, nodeColor, compatColor, compatLevel, compatScore, relationEmoji } = data;

  const displayName = name?.length > 5 ? name.slice(0, 5) + '..' : name;

  return (
    <div className="relation-node-wrapper">
      <div className="relation-glow" style={{ borderColor: compatColor }} />
      <div
        className="relation-circle"
        style={{
          background: nodeColor,
          borderColor: compatColor,
          boxShadow: `0 0 20px ${compatColor}44`
        }}
      >
        <span className="relation-emoji">{relationEmoji}</span>
        <span className="relation-name">{displayName}</span>
        <span className="relation-type">{mbtiType || '???'}</span>
      </div>
      {compatScore > 0 && (
        <div className="score-badge" style={{ background: compatColor }}>
          {compatScore}%
        </div>
      )}
      <Handle type="target" position={Position.Top} style={{ opacity: 0 }} />
      <Handle type="target" position={Position.Right} id="right" style={{ opacity: 0 }} />
      <Handle type="target" position={Position.Bottom} id="bottom" style={{ opacity: 0 }} />
      <Handle type="target" position={Position.Left} id="left" style={{ opacity: 0 }} />
      <style jsx>{`
        .relation-node-wrapper {
          position: relative;
          width: 80px;
          height: 80px;
          display: flex;
          align-items: center;
          justify-content: center;
          animation: floatNode 3.5s ease-in-out infinite;
          cursor: pointer;
        }
        .relation-glow {
          position: absolute;
          width: 96px;
          height: 96px;
          border-radius: 50%;
          border: 2px solid;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          animation: glowPulse 2.5s ease-in-out infinite;
        }
        .relation-circle {
          width: 80px;
          height: 80px;
          border-radius: 50%;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 1px;
          border: 2.5px solid;
          position: relative;
          z-index: 1;
          transition: transform 0.2s ease, filter 0.2s ease;
        }
        .relation-node-wrapper:hover .relation-circle {
          transform: scale(1.08);
          filter: brightness(1.15);
        }
        .relation-emoji {
          font-size: 18px;
          line-height: 1;
        }
        .relation-name {
          font-size: 10px;
          font-weight: 700;
          color: rgba(255, 255, 255, 0.95);
          text-align: center;
          max-width: 65px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .relation-type {
          font-size: 8px;
          font-weight: 600;
          color: rgba(255, 255, 255, 0.7);
        }
        .score-badge {
          position: absolute;
          bottom: -4px;
          right: -4px;
          font-size: 9px;
          font-weight: 800;
          color: white;
          padding: 2px 6px;
          border-radius: 8px;
          z-index: 2;
          box-shadow: 0 2px 6px rgba(0,0,0,0.3);
        }
        @keyframes floatNode {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-4px); }
        }
        @keyframes glowPulse {
          0%, 100% { opacity: 0.3; }
          50% { opacity: 0.6; }
        }
      `}</style>
    </div>
  );
}

const RelationNode = memo(RelationNodeComponent);
export default RelationNode;
