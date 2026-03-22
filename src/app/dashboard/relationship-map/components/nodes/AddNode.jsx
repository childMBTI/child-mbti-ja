import { memo } from 'react';
import { Handle, Position } from '@xyflow/react';

function AddNodeComponent({ data }) {
  return (
    <div className="add-node-wrapper">
      <div className="add-circle">
        <span className="add-icon">+</span>
        <span className="add-text">関係を追加</span>
      </div>
      <Handle type="target" position={Position.Top} style={{ opacity: 0 }} />
      <Handle type="target" position={Position.Right} id="right" style={{ opacity: 0 }} />
      <Handle type="target" position={Position.Bottom} id="bottom" style={{ opacity: 0 }} />
      <Handle type="target" position={Position.Left} id="left" style={{ opacity: 0 }} />
      <style jsx>{`
        .add-node-wrapper {
          width: 80px;
          height: 80px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
        }
        .add-circle {
          width: 80px;
          height: 80px;
          border-radius: 50%;
          border: 2px dashed rgba(255, 255, 255, 0.3);
          background: rgba(255, 255, 255, 0.04);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 4px;
          transition: all 0.25s ease;
        }
        .add-node-wrapper:hover .add-circle {
          border-color: rgba(255, 255, 255, 0.55);
          background: rgba(255, 255, 255, 0.1);
          transform: scale(1.05);
        }
        .add-icon {
          font-size: 22px;
          color: rgba(255, 255, 255, 0.5);
          font-weight: 300;
          line-height: 1;
        }
        .add-text {
          font-size: 8px;
          color: rgba(255, 255, 255, 0.4);
          font-weight: 600;
        }
        .add-node-wrapper:hover .add-icon {
          color: rgba(255, 255, 255, 0.8);
        }
        .add-node-wrapper:hover .add-text {
          color: rgba(255, 255, 255, 0.6);
        }
      `}</style>
    </div>
  );
}

const AddNode = memo(AddNodeComponent);
export default AddNode;
