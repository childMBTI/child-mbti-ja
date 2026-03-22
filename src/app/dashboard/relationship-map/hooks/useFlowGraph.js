import { useMemo } from 'react';
import { childMbtiTypesJa, compatColors, relationEmojis } from '../utils/constants';
import { getCompatibilityLevel, getCompatibilityScore } from '../utils/compatibility';

const RING_RADIUS = 250;

export function useFlowGraph(selectedChild, connections) {
  const nodes = useMemo(() => {
    if (!selectedChild) return [];

    const result = [];
    const totalSlots = connections.length + 1; // +1 for add button

    // Center node
    result.push({
      id: 'center',
      type: 'centerNode',
      position: { x: 0, y: 0 },
      draggable: false,
      data: {
        name: selectedChild.name,
        avatar: selectedChild.avatar || '🧒',
        mbtiType: selectedChild.mbtiType,
        color: childMbtiTypesJa[selectedChild.mbtiType]?.color || '#667eea',
        emoji: childMbtiTypesJa[selectedChild.mbtiType]?.emoji || '',
      },
    });

    // Connection nodes in radial layout
    connections.forEach((conn, i) => {
      const angle = (i / totalSlots) * 2 * Math.PI - Math.PI / 2;
      const x = RING_RADIUS * Math.cos(angle);
      const y = RING_RADIUS * Math.sin(angle);

      const level = selectedChild.mbtiType && conn.mbtiType
        ? getCompatibilityLevel(selectedChild.mbtiType, conn.mbtiType)
        : 'unknown';
      const score = selectedChild.mbtiType && conn.mbtiType
        ? getCompatibilityScore(selectedChild.mbtiType, conn.mbtiType)
        : 0;
      const nodeColor = conn.mbtiType
        ? (childMbtiTypesJa[conn.mbtiType]?.color || '#667eea')
        : '#4b5563';

      result.push({
        id: `conn-${conn.id}`,
        type: 'relationNode',
        position: { x, y },
        data: {
          connectionId: conn.id,
          name: conn.name,
          relation: conn.relation,
          mbtiType: conn.mbtiType,
          nodeColor,
          compatLevel: level,
          compatColor: compatColors[level],
          compatScore: score,
          relationEmoji: relationEmojis[conn.relation] || '👤',
        },
      });
    });

    // Add button node
    const addAngle = (connections.length / totalSlots) * 2 * Math.PI - Math.PI / 2;
    const addX = RING_RADIUS * Math.cos(addAngle);
    const addY = RING_RADIUS * Math.sin(addAngle);

    result.push({
      id: 'add-node',
      type: 'addNode',
      position: { x: addX, y: addY },
      draggable: false,
      data: {},
    });

    return result;
  }, [selectedChild, connections]);

  const edges = useMemo(() => {
    if (!selectedChild) return [];

    const result = [];

    connections.forEach((conn) => {
      const level = selectedChild.mbtiType && conn.mbtiType
        ? getCompatibilityLevel(selectedChild.mbtiType, conn.mbtiType)
        : 'unknown';

      result.push({
        id: `edge-${conn.id}`,
        source: 'center',
        target: `conn-${conn.id}`,
        type: 'compatibility',
        data: {
          level,
          color: compatColors[level],
          hasMbtiType: !!conn.mbtiType,
        },
      });
    });

    // Dashed edge to add node
    result.push({
      id: 'edge-add',
      source: 'center',
      target: 'add-node',
      type: 'compatibility',
      data: {
        level: 'add',
        color: 'rgba(255,255,255,0.15)',
        hasMbtiType: true,
      },
    });

    return result;
  }, [selectedChild, connections]);

  return { nodes, edges };
}
