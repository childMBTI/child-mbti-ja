'use client';

import { memo, useCallback } from 'react';
import {
  ReactFlow,
  MiniMap,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import '../styles/flow-theme.css';
import CenterNode from './nodes/CenterNode';
import RelationNode from './nodes/RelationNode';
import AddNode from './nodes/AddNode';
import CompatibilityEdge from './edges/CompatibilityEdge';
import { childMbtiTypesJa, compatColors } from '../utils/constants';

const nodeTypes = {
  centerNode: CenterNode,
  relationNode: RelationNode,
  addNode: AddNode,
};

const edgeTypes = {
  compatibility: CompatibilityEdge,
};

const defaultViewport = { x: 300, y: 300, zoom: 0.85 };

function MindMapFlowComponent({
  initialNodes,
  initialEdges,
  onNodeClicked,
  onAddConnection,
}) {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  // Update nodes/edges when props change
  // (useEffect would cause issues, so we check via key prop on parent)

  const handleNodeClick = useCallback((event, node) => {
    if (node.type === 'addNode') {
      onAddConnection?.();
    } else if (node.type === 'relationNode') {
      onNodeClicked?.(node.data.connectionId);
    }
  }, [onAddConnection, onNodeClicked]);

  const minimapNodeColor = useCallback((node) => {
    if (node.type === 'centerNode') return node.data?.color || '#667eea';
    if (node.type === 'addNode') return 'rgba(255, 255, 255, 0.2)';
    return node.data?.nodeColor || '#4b5563';
  }, []);

  return (
    <div className="flow-container">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={handleNodeClick}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        fitView
        fitViewOptions={{ padding: 0.4 }}
        minZoom={0.3}
        maxZoom={2.5}
        defaultViewport={defaultViewport}
        nodesConnectable={false}
        nodesDraggable={true}
        panOnDrag={true}
        zoomOnScroll={true}
        zoomOnPinch={true}
        selectNodesOnDrag={false}
        proOptions={{ hideAttribution: true }}
      >
        <Background variant="dots" gap={24} size={1} color="rgba(255, 255, 255, 0.06)" />
        <MiniMap
          nodeColor={minimapNodeColor}
          maskColor="rgba(0, 0, 0, 0.5)"
          style={{ height: 80, width: 120 }}
          pannable
          zoomable
        />
        <Controls showInteractive={false} />
      </ReactFlow>
      <style jsx>{`
        .flow-container {
          width: 100%;
          height: 500px;
          border-radius: 20px;
          overflow: hidden;
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.08);
        }
        @media (max-width: 768px) {
          .flow-container {
            height: 400px;
            border-radius: 16px;
          }
        }
        @media (min-width: 1024px) {
          .flow-container {
            height: 600px;
          }
        }
      `}</style>
    </div>
  );
}

const MindMapFlow = memo(MindMapFlowComponent);
export default MindMapFlow;
