import { memo } from 'react';
import { getBezierPath } from '@xyflow/react';

function CompatibilityEdgeComponent({
  id, sourceX, sourceY, targetX, targetY,
  sourcePosition, targetPosition, data
}) {
  const { level, color, hasMbtiType } = data || {};

  const [edgePath] = getBezierPath({
    sourceX, sourceY, targetX, targetY,
    sourcePosition, targetPosition,
  });

  const strokeWidth = level === 'best' ? 3 : level === 'good' ? 2.5 : level === 'add' ? 1.5 : 2;
  const opacity = level === 'add' ? 0.4 : 0.6;
  const dashArray = (!hasMbtiType || level === 'add') ? '8 4' : 'none';
  const isAnimated = !hasMbtiType || level === 'add';

  return (
    <>
      <path
        id={id}
        d={edgePath}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeOpacity={opacity}
        strokeDasharray={dashArray}
        className={isAnimated ? 'animated-edge' : ''}
        strokeLinecap="round"
      />
    </>
  );
}

const CompatibilityEdge = memo(CompatibilityEdgeComponent);
export default CompatibilityEdge;
