import { useCallback } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  addEdge,
  type Connection,
  type Node,
  type Edge,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { motion } from 'framer-motion';

const initialNodes: Node[] = [
  {
    id: 'input-1',
    type: 'default',
    position: { x: 100, y: 200 },
    data: { label: '📥 Input' },
    style: {
      background: '#121212',
      color: '#F5F5F5',
      border: '1px solid rgba(255,255,255,0.08)',
      borderRadius: '12px',
      padding: '12px 20px',
      fontSize: '13px',
      fontFamily: 'Inter, sans-serif',
    },
  },
  {
    id: 'prompt-1',
    type: 'default',
    position: { x: 350, y: 200 },
    data: { label: '✎ Prompt Template' },
    style: {
      background: '#121212',
      color: '#F5F5F5',
      border: '1px solid rgba(255,255,255,0.08)',
      borderRadius: '12px',
      padding: '12px 20px',
      fontSize: '13px',
      fontFamily: 'Inter, sans-serif',
    },
  },
  {
    id: 'model-1',
    type: 'default',
    position: { x: 620, y: 200 },
    data: { label: '◆ Model' },
    style: {
      background: '#161616',
      color: '#F5F5F5',
      border: '1px solid rgba(255,255,255,0.12)',
      borderRadius: '12px',
      padding: '12px 20px',
      fontSize: '13px',
      fontWeight: '500',
      fontFamily: 'Inter, sans-serif',
    },
  },
  {
    id: 'output-1',
    type: 'default',
    position: { x: 880, y: 200 },
    data: { label: '↗ Output' },
    style: {
      background: '#121212',
      color: '#F5F5F5',
      border: '1px solid rgba(255,255,255,0.08)',
      borderRadius: '12px',
      padding: '12px 20px',
      fontSize: '13px',
      fontFamily: 'Inter, sans-serif',
    },
  },
];

const initialEdges: Edge[] = [
  { id: 'e-1', source: 'input-1', target: 'prompt-1', animated: true, style: { stroke: 'rgba(255,255,255,0.15)' } },
  { id: 'e-2', source: 'prompt-1', target: 'model-1', animated: true, style: { stroke: 'rgba(255,255,255,0.15)' } },
  { id: 'e-3', source: 'model-1', target: 'output-1', animated: true, style: { stroke: 'rgba(255,255,255,0.15)' } },
];

export function BuilderPage() {
  const [nodes, , onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  const onConnect = useCallback(
    (connection: Connection) => setEdges((eds) => addEdge({ ...connection, animated: true, style: { stroke: 'rgba(255,255,255,0.15)' } }, eds)),
    [setEdges],
  );

  return (
    <div className="h-full flex flex-col">
      <div className="px-6 py-4 border-b border-border flex items-center justify-between shrink-0">
        <div>
          <h2 className="text-base font-semibold text-text-primary">AI Builder</h2>
          <p className="text-xs text-text-muted">Visual workflow editor — drag and connect nodes to create AI pipelines.</p>
        </div>
        <span className="px-2.5 py-1 rounded-full text-[10px] font-medium tracking-wider uppercase text-text-faint border border-border">
          Preview
        </span>
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex-1"
      >
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          fitView
          style={{ background: '#050505' }}
          proOptions={{ hideAttribution: true }}
        >
          <Background color="rgba(255,255,255,0.03)" gap={20} />
          <Controls
            style={{
              background: '#121212',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: '8px',
            }}
          />
          <MiniMap
            style={{
              background: '#0B0B0B',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: '8px',
            }}
            nodeColor="#1A1A1A"
            maskColor="rgba(5,5,5,0.7)"
          />
        </ReactFlow>
      </motion.div>
    </div>
  );
}
